
const analyzeRouteSafety = (
    route,
    environmentSafety,
    preferredDistance
) => {
    try {
        const warnings = [];

        let status = "safe";

        // Validate route information
        if (
            !route ||
            !Number.isFinite(route.distanceInKm) ||
            route.distanceInKm <= 0
        ) {
            throw new Error("Invalid route information");
        }

        // Validate environmental safety information
        const allowedStatuses = [
            "safe",
            "caution",
            "unsafe",
            "unknown"
        ];

        if (
            !environmentSafety ||
            !allowedStatuses.includes(environmentSafety.status)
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
            throw new Error(
                "Invalid preferred running distance"
            );
        }

        // Check environmental safety
        if (environmentSafety.status === "unsafe") {
            status = "unsafe";

            warnings.push(
                "Environmental conditions are not suitable for outdoor running."
            );
        }
        else if (
            environmentSafety.status === "caution" ||
            environmentSafety.status === "unknown"
        ) {
            status = "caution";

            warnings.push(
                "Environmental conditions require extra precautions."
            );
        }

        // Check preferred running distance
        if (route.distanceInKm > preferredDistance) {
            warnings.push(
                "The route is longer than your preferred running distance."
            );

            if (status === "safe") {
                status = "caution";
            }
        }

        return {
            status,
            routeDistance: route.distanceInKm,
            preferredDistance,
            warnings,

            recommendation:
                status === "unsafe"
                    ? "Avoid this outdoor running route."
                    : status === "caution"
                        ? "Review the warnings before starting your run."
                        : "This route meets the current safety checks."
        };

    } catch (error) {
        throw new Error(
            `Route safety analysis error: ${error.message}`
        );
    }
};

export default analyzeRouteSafety;
