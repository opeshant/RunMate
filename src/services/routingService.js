
const getRunningRoute = async (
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

        // Valhalla request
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
            directions_type: "instructions"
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

        // Validate route response
        if (
            !data ||
            !data.trip ||
            !Array.isArray(data.trip.legs) ||
            data.trip.legs.length === 0 ||
            !data.trip.summary
        ) {
            throw new Error("Invalid routing API response");
        }

        const summary = data.trip.summary;
        const leg = data.trip.legs[0];

        if (
            !Number.isFinite(summary.length) ||
            !Number.isFinite(summary.time) ||
            !leg.shape
        ) {
            throw new Error("Incomplete route information");
        }

        // Return route information
        return {
            distanceInKm: Number(summary.length.toFixed(2)),

            estimatedDurationInMinutes: Math.round(
                summary.time / 60
            ),

            routeGeometry: leg.shape,

            directions: Array.isArray(leg.maneuvers)
                ? leg.maneuvers.map(maneuver => ({
                    instruction: maneuver.instruction,
                    distanceInMeters: maneuver.length * 1000,
                    durationInSeconds: maneuver.time
                }))
                : []
        };

    } catch (error) {
        throw new Error(
            `Routing service error: ${error.message}`
        );
    }
};

export default getRunningRoute;
