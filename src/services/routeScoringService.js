
const scoreRoute = (
    route,
    environmentSafety,
    preferredDistance,
    fastestDuration = route?.estimatedDurationInMinutes
) => {
    try {
        // Validate route information
        if (
            !route ||
            !Number.isFinite(route.distanceInKm) ||
            route.distanceInKm <= 0
        ) {
            throw new Error("Invalid route information");
        }

        // Validate route duration
        if (
            !Number.isFinite(route.estimatedDurationInMinutes) ||
            route.estimatedDurationInMinutes <= 0
        ) {
            throw new Error("Invalid route duration");
        }

        // Validate environmental safety
        if (
            !environmentSafety ||
            !["safe", "caution", "unsafe", "unknown"].includes(
                environmentSafety.status
            )
        ) {
            throw new Error(
                "Invalid environmental safety information"
            );
        }

        // Validate preferred distance
        if (
            !Number.isFinite(preferredDistance) ||
            preferredDistance <= 0
        ) {
            throw new Error("Invalid preferred distance");
        }

        // Validate fastest duration
        if (
            !Number.isFinite(fastestDuration) ||
            fastestDuration <= 0
        ) {
            throw new Error("Invalid fastest route duration");
        }

        let score = 100;

        const reasons = [];

        // Environmental safety penalty
        if (environmentSafety.status === "unsafe") {
            score -= 70;

            reasons.push(
                "Unsafe environmental conditions"
            );
        }
        else if (environmentSafety.status === "caution") {
            score -= 30;

            reasons.push(
                "Environmental conditions require caution"
            );
        }
        else if (environmentSafety.status === "unknown") {
            score -= 50;

            reasons.push(
                "Environmental data is unavailable"
            );
        }

        // Preferred distance penalty
        const distanceDifference = Math.abs(
            route.distanceInKm - preferredDistance
        );

        const distancePenalty = Math.min(
            30,
            distanceDifference * 10
        );

        score -= distancePenalty;

        if (distanceDifference > 0.5) {
            reasons.push(
                "Route distance differs from your preferred distance"
            );
        }

        // Duration penalty
        const extraDuration =
            route.estimatedDurationInMinutes - fastestDuration;

        const durationPenalty = Math.min(
            10,
            Math.max(0, extraDuration * 0.5)
        );

        score -= durationPenalty;

        if (extraDuration > 2) {
            reasons.push(
                "Route takes longer than the fastest available route"
            );
        }

        // Keep score between 0 and 100
        score = Math.max(
            0,
            Math.min(100, Math.round(score))
        );

        return {
            routeDistance: route.distanceInKm,

            estimatedDurationInMinutes:
                route.estimatedDurationInMinutes,

            preferredDistance,

            score,

            safetyStatus: environmentSafety.status,

            isSafeToRecommend:
                environmentSafety.status === "safe",

            reasons,

            rating:
                score >= 80
                    ? "excellent"
                    : score >= 60
                        ? "good"
                        : score >= 40
                            ? "moderate"
                            : "poor"
        };

    } catch (error) {
        throw new Error(
            `Route scoring error: ${error.message}`
        );
    }
};

export default scoreRoute;
