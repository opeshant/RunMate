
const getAlternativeRoutes = async (
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude
) => {
    try {
        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ];

        // Validate coordinates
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
                `Routing API failed with status ${response.status}`
            );
        }

        const data = await response.json();

        if (!data.trip) {
            throw new Error("No pedestrian route found");
        }

        // Collect primary route and alternative routes
        const allTrips = [
            data.trip,
            ...(data.alternates || []).map(alternate =>
                alternate.trip || alternate
            )
        ];

        const alternatives = [];
        const usedGeometries = new Set();

        for (const trip of allTrips) {
            if (!trip || !trip.legs?.length || !trip.summary) {
                continue;
            }

            const leg = trip.legs[0];

            if (!leg.shape) {
                continue;
            }

            // Avoid duplicate routes
            if (usedGeometries.has(leg.shape)) {
                continue;
            }

            usedGeometries.add(leg.shape);

            alternatives.push({
                routeId: `route_${alternatives.length + 1}`,

                distanceInKm: Number(
                    trip.summary.length.toFixed(2)
                ),

                estimatedDurationInMinutes: Math.round(
                    trip.summary.time / 60
                ),

                routeGeometry: leg.shape,

                directions: leg.maneuvers?.map(maneuver => ({
                    instruction: maneuver.instruction,
                    distanceInMeters: maneuver.length * 1000,
                    durationInSeconds: maneuver.time
                })) || []
            });
        }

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
