
import scoreRoute from "./routeScoringService.js";

const compareRoutes = (
    routes,
    environmentSafety,
    preferredDistance
) => {
    if (!Array.isArray(routes) || routes.length === 0) {
        throw new Error("At least one route is required");
    }

    const scoredRoutes = routes.map((route) => {
        const scoring = scoreRoute(
            route,
            environmentSafety,
            preferredDistance
        );

        return {
            ...route,
            scoring
        };
    });

    scoredRoutes.sort((a, b) => {
        return b.scoring.score - a.scoring.score;
    });

    return {
        totalRoutes: scoredRoutes.length,
        routes: scoredRoutes,
        recommendedRoute:
            scoredRoutes.find(
                route => environmentSafety.status !== "unsafe"
            )?.routeId || null
    };
};

export default compareRoutes;
