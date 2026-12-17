
const getAlternativeRoutes = async (
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude
) => {
    try {
        // Validate coordinates
        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ];

        if (
            !coordinates.every(Number.isFinite) ||
            startLatitude < -90 ||
            startLatitude > 90 ||
            endLatitude < -90 ||
            endLatitude > 90 ||
            startLongitude < -180 ||
            startLongitude > 180 ||
            endLongitude < -180 ||
            endLongitude > 180
        ) {
            throw new Error("Invalid coordinates");
        }

        // Request primary route + 2 alternatives
        const requestBody = {
            locations: [
                {
                    lat: startLatitude,
                    lon: startLongitude,
                    type: "break"
                },
                {
                    lat: endLatitude,
                    lon: endLongitude,
                    type: "break"
                }
            ],
            costing: "pedestrian",
            units: "kilometers",
            shape_format: "geojson",
            directions_type: "instructions",
            alternates: 2
        };

        const response = await fetch(
            "https://valhalla1.openstreetmap.de/route",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody),
                signal: AbortSignal.timeout(30000)
            }
        );

        if (!response.ok) {
            throw new Error(
                `Routing API returned status ${response.status}`
            );
        }

        const data = await response.json();

        // Validate primary route response
        if (
            !data ||
            !data.trip ||
            !Array.isArray(data.trip.legs) ||
            !data.trip.summary
        ) {
            throw new Error("Invalid routing API response");
        }

        // Collect primary route and alternative routes
        const allTrips = [
            data.trip,
            ...(Array.isArray(data.alternates)
                ? data.alternates.map(alternate =>
                    alternate?.trip || alternate
                )
                : [])
        ];

        const alternatives = [];

        const usedGeometries = new Set();

        for (const trip of allTrips) {

            // Validate each trip
            if (
                !trip ||
                !Array.isArray(trip.legs) ||
                trip.legs.length === 0 ||
                !trip.summary
            ) {
                continue;
            }

            const leg = trip.legs[0];

            if (
                typeof leg.shape !== "string" ||
                leg.shape.length === 0
            ) {
                continue;
            }

            if (
                !Number.isFinite(trip.summary.length) ||
                trip.summary.length <= 0 ||
                !Number.isFinite(trip.summary.time) ||
                trip.summary.time <= 0
            ) {
                continue;
            }

            // Avoid duplicate routes
            if (usedGeometries.has(leg.shape)) {
                continue;
            }

            usedGeometries.add(leg.shape);

            // Validate maneuver information
            const directions = Array.isArray(leg.maneuvers)
                ? leg.maneuvers
                    .filter(maneuver =>
                        maneuver &&
                        typeof maneuver.instruction === "string" &&
                        Number.isFinite(maneuver.length) &&
                        Number.isFinite(maneuver.time)
                    )
                    .map(maneuver => ({
                        instruction: maneuver.instruction,
                        distanceInMeters: maneuver.length * 1000,
                        durationInSeconds: maneuver.time
                    }))
                : [];

            alternatives.push({
                routeId: `route_${alternatives.length + 1}`,

                distanceInKm: Number(
                    trip.summary.length.toFixed(2)
                ),

                estimatedDurationInMinutes: Math.round(
                    trip.summary.time / 60
                ),

                routeGeometry: leg.shape,

                directions
            });
        }

        // Ensure at least one valid route exists
        if (alternatives.length === 0) {
            throw new Error("No valid routes found");
        }

        return {
            totalAlternatives: alternatives.length,
            alternatives
        };

    } catch (error) {
        throw new Error(
            `Alternative route service error: ${error.message}`
        );
    }
};

export default getAlternativeRoutes;
