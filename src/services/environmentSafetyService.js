
const analyzeEnvironmentSafety = (weatherSafety, airQualitySafety) => {

    const warnings = [
        ...weatherSafety.warnings,
        ...airQualitySafety.warnings
    ];

    const statuses = [
        weatherSafety.status,
        airQualitySafety.status
    ];

    let status = "safe";

    if (statuses.includes("unsafe")) {
        status = "unsafe";
    }
    else if (
        statuses.includes("caution") ||
        statuses.includes("unknown")
    ) {
        status = "caution";
    }

    let recommendation = "Environmental conditions look suitable for outdoor running.";

    if (status === "unsafe") {
        recommendation = "Outdoor running is not recommended due to environmental conditions.";
    }
    else if (status === "caution") {
        recommendation = "Running may be possible, but take precautions and review the warnings.";
    }

    return {
        status,
        warnings,
        weatherStatus: weatherSafety.status,
        airQualityStatus: airQualitySafety.status,
        recommendation
    };
};

export default analyzeEnvironmentSafety;
