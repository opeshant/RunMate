
const analyzeRouteSafety = (
    route,
    environmentSafety,
    preferredDistance
) => {
    const warnings = [];

    let status = "safe";

    if (
        !route ||
        !Number.isFinite(route.distanceInKm) ||
        route.distanceInKm <= 0
    ) {
        throw new Error("Invalid route information");
    }

    if (!environmentSafety || !environmentSafety.status) {
        throw new Error("Environmental safety information is missing");
    }

    if (
        !Number.isFinite(preferredDistance) ||
        preferredDistance <= 0
    ) {
        throw new Error("Invalid preferred running distance");
    }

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
};

export default analyzeRouteSafety;

