
const analyzeAirQualitySafety = (airQuality) => {
    const {
        usAqi,
        pm25,
        pm10
    } = airQuality;

    const warnings = [];

    let status = "safe";

    if (usAqi === null || usAqi === undefined) {
        return {
            status: "unknown",
            warnings: ["AQI data is currently unavailable."],
            recommendation: "Check local air quality before running."
        };
    }

    // AQI analysis
    if (usAqi > 300) {
        warnings.push("Hazardous air quality: Avoid outdoor running.");
        status = "unsafe";
    }
    else if (usAqi > 200) {
        warnings.push("Very unhealthy air quality: Avoid outdoor running.");
        status = "unsafe";
    }
    else if (usAqi > 150) {
        warnings.push("Unhealthy air quality: Outdoor running is not recommended.");
        status = "unsafe";
    }
    else if (usAqi > 100) {
        warnings.push("Air quality is unhealthy for sensitive groups.");
        status = "caution";
    }
    else if (usAqi > 50) {
        warnings.push("Moderate air quality: Consider reducing running intensity.");
        status = "caution";
    }

    // PM2.5 information
    if (pm25 !== null && pm25 !== undefined && pm25 > 35.4) {
        warnings.push("Elevated PM2.5 concentration detected.");
    }

    // PM10 information
    if (pm10 !== null && pm10 !== undefined && pm10 > 154) {
        warnings.push("Elevated PM10 concentration detected.");
    }

    return {
        status,
        usAqi,
        pm25,
        pm10,
        warnings,
        recommendation:
            status === "unsafe"
                ? "Outdoor running is not recommended due to poor air quality."
                : status === "caution"
                    ? "Running may be possible, but take precautions."
                    : "Air quality looks suitable for outdoor running."
    };
};

export default analyzeAirQualitySafety;

