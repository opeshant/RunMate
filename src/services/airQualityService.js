
const getAirQuality = async (latitude, longitude) => {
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

        const url = new URL(
            "https://air-quality-api.open-meteo.com/v1/air-quality"
        );

        url.search = new URLSearchParams({
            latitude: latitude,
            longitude: longitude,
            current: [
                "us_aqi",
                "pm2_5",
                "pm10",
                "ozone",
                "nitrogen_dioxide",
                "sulphur_dioxide",
                "carbon_monoxide"
            ].join(","),
            timezone: "auto"
        }).toString();

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch air quality data");
        }

        const data = await response.json();

        return {
            location: {
                latitude,
                longitude,
                timezone: data.timezone
            },

            currentAirQuality: {
                time: data.current.time,
                usAqi: data.current.us_aqi,
                pm25: data.current.pm2_5,
                pm10: data.current.pm10,
                ozone: data.current.ozone,
                nitrogenDioxide: data.current.nitrogen_dioxide,
                sulphurDioxide: data.current.sulphur_dioxide,
                carbonMonoxide: data.current.carbon_monoxide
            }
        };

    } catch (error) {
        throw new Error(`Air quality service error: ${error.message}`);
    }
};

export default getAirQuality;
