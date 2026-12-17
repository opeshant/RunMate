
import scoreRoute from "./routeScoringService.js";

const compareRoutes = (
    routes,
    environmentSafety,
    preferredDistance
) => {
    try {
        // Validate routes array
        if (
            !Array.isArray(routes) ||
            routes.length === 0
        ) {
            throw new Error("At least one route is required");
        }

        // Validate every route
        routes.forEach(route => {
            if (
                !route ||
                !Number.isFinite(route.distanceInKm) ||
                route.distanceInKm <= 0
            ) {
                throw new Error("Invalid route information");
            }

            if (
                !Number.isFinite(route.estimatedDurationInMinutes) ||
                route.estimatedDurationInMinutes <= 0
            ) {
                throw new Error("Invalid route duration");
            }
        });

        // Find the fastest available route
        const durations = routes.map(
            route => route.estimatedDurationInMinutes
        );

        const fastestDuration = Math.min(...durations);

        // Score every route
        const scoredRoutes = routes.map(route => {
            const scoring = scoreRoute(
                route,
                environmentSafety,
                preferredDistance,
                fastestDuration
            );

            return {
                ...route,
                scoring
            };
        });

        // Sort routes by score
        scoredRoutes.sort((a, b) => {
            return b.scoring.score - a.scoring.score;
        });

        // Find the highest-scoring safe route
        const recommendedRoute = scoredRoutes.find(
            route => route.scoring.isSafeToRecommend
        );

        return {
            totalRoutes: scoredRoutes.length,
            fastestDuration,
            routes: scoredRoutes,
            recommendedRoute: recommendedRoute
                ? recommendedRoute.routeId
                : null
        };

    } catch (error) {
        throw new Error(
            `Route comparison error: ${error.message}`
        );
    }
};

export default compareRoutes;
