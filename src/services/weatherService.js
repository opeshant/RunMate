
const getWeather = async (latitude, longitude) => {
    try {
        // Validate coordinates
        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            throw new Error("Invalid latitude or longitude");
        }

        const url = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        url.search = new URLSearchParams({
            latitude: latitude,
            longitude: longitude,
            current: [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "rain",
                "showers",
                "snowfall",
                "weather_code",
                "cloud_cover",
                "wind_speed_10m",
                "wind_gusts_10m"
            ].join(","),
            hourly: "visibility",
            timezone: "auto",
            forecast_days: "1"
        }).toString();

        // Fetch weather with timeout
        const response = await fetch(url, {
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            throw new Error(
                `Weather API returned status ${response.status}`
            );
        }

        const data = await response.json();

        // Validate API response
        if (
            !data ||
            !data.current ||
            !data.hourly ||
            !Array.isArray(data.hourly.time) ||
            !Array.isArray(data.hourly.visibility)
        ) {
            throw new Error("Invalid weather API response");
        }

        const current = data.current;

        const currentTimeIndex = data.hourly.time.indexOf(
            current.time
        );

        const visibility =
            currentTimeIndex !== -1
                ? data.hourly.visibility[currentTimeIndex]
                : null;

        return {
            location: {
                latitude,
                longitude,
                timezone: data.timezone || null
            },

            currentWeather: {
                time: current.time,
                temperature: current.temperature_2m ?? null,
                humidity: current.relative_humidity_2m ?? null,
                feelsLike: current.apparent_temperature ?? null,
                precipitation: current.precipitation ?? null,
                rain: current.rain ?? null,
                showers: current.showers ?? null,
                snowfall: current.snowfall ?? null,
                weatherCode: current.weather_code ?? null,
                cloudCover: current.cloud_cover ?? null,
                windSpeed: current.wind_speed_10m ?? null,
                windGusts: current.wind_gusts_10m ?? null,
                visibility
            }
        };

    } catch (error) {
        throw new Error(
            `Weather service error: ${error.message}`
        );
    }
};

export default getWeather;
