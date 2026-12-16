
import getRunningRoute from "./routingService.js";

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

        // Currently, we fetch one pedestrian route.
        // Multiple route alternatives will be added later.

        const route = await getRunningRoute(
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        );

        return {
            totalAlternatives: 1,
            alternatives: [
                {
                    routeId: "route_1",
                    ...route
                }
            ]
        };

    } catch (error) {
        throw new Error(
            `Alternative route service error: ${error.message}`
        );
    }
};

export default getAlternativeRoutes;
