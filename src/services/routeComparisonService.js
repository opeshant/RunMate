
import scoreRoute from "./routeScoringService.js";

const compareRoutes = (
    routes,
    environmentSafety,
    preferredDistance
) => {
    if (!Array.isArray(routes) || routes.length === 0) {
        throw new Error("At least one route is required");
    }

    // Find the fastest available route
    const durations = routes
        .map(route => route.estimatedDurationInMinutes)
        .filter(duration =>
            Number.isFinite(duration) && duration > 0
        );

    const fastestDuration = durations.length > 0
        ? Math.min(...durations)
        : null;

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
};

export default compareRoutes;
