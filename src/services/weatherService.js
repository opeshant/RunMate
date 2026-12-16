
const getWeather = async (latitude, longitude) => {
    try {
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

        const url = new URL("https://api.open-meteo.com/v1/forecast");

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

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch weather data");
        }

        const data = await response.json();

        const currentTimeIndex = data.hourly.time.indexOf(
            data.current.time
        );

        const visibility =
            currentTimeIndex !== -1
                ? data.hourly.visibility[currentTimeIndex]
                : null;

        return {
            location: {
                latitude,
                longitude,
                timezone: data.timezone
            },

            currentWeather: {
                time: data.current.time,
                temperature: data.current.temperature_2m,
                humidity: data.current.relative_humidity_2m,
                feelsLike: data.current.apparent_temperature,
                precipitation: data.current.precipitation,
                rain: data.current.rain,
                showers: data.current.showers,
                snowfall: data.current.snowfall,
                weatherCode: data.current.weather_code,
                cloudCover: data.current.cloud_cover,
                windSpeed: data.current.wind_speed_10m,
                windGusts: data.current.wind_gusts_10m,
                visibility
            }
        };

    } catch (error) {
        throw new Error(`Weather service error: ${error.message}`);
    }
};

export default getWeather;

