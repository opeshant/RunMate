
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

    const recommendedRoute = scoredRoutes.find(
        route => route.scoring.isSafeToRecommend
    );

    return {
        totalRoutes: scoredRoutes.length,
        routes: scoredRoutes,
        recommendedRoute: recommendedRoute
            ? recommendedRoute.routeId
            : null
    };
};

export default compareRoutes;
