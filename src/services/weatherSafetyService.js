
const analyzeWeatherSafety = (weather) => {
    const {
        temperature,
        feelsLike,
        rain,
        windSpeed,
        visibility
    } = weather;

    const warnings = [];

    // Temperature analysis
    if (feelsLike >= 35) {
        warnings.push("Extreme heat: Avoid outdoor running");
    } else if (feelsLike >= 30) {
        warnings.push("High temperature: Reduce running intensity");
    }

    if (feelsLike <= 5) {
        warnings.push("Very cold conditions: Wear warm clothing");
    }

    // Rain analysis
    if (rain >= 2.5) {
        warnings.push("Heavy rain: Running is not recommended");
    } else if (rain > 0) {
        warnings.push("Rain detected: Be careful on slippery roads");
    }

    // Wind analysis
    if (windSpeed >= 40) {
        warnings.push("Strong winds: Avoid outdoor running");
    } else if (windSpeed >= 25) {
        warnings.push("High wind speed: Run with caution");
    }

    // Visibility analysis
    if (visibility !== null && visibility < 1000) {
        warnings.push("Very poor visibility: Avoid outdoor running");
    } else if (visibility !== null && visibility < 3000) {
        warnings.push("Low visibility: Wear reflective clothing");
    }

    // Final safety classification
    const unsafe = warnings.some(warning =>
        warning.includes("Avoid")
    );

    const caution = warnings.length > 0;

    let status = "safe";

    if (unsafe) {
        status = "unsafe";
    } else if (caution) {
        status = "caution";
    }

    return {
        status,
        warnings,
        temperature,
        feelsLike,
        recommendation:
            status === "unsafe"
                ? "Outdoor running is not recommended."
                : status === "caution"
                    ? "Running is possible, but take precautions."
                    : "Weather conditions look suitable for running."
    };
};

export default analyzeWeatherSafety;
