
const getAirQuality = async (latitude, longitude) => {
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

        // Fetch air quality with timeout
        const response = await fetch(url, {
            signal: AbortSignal.timeout(15000)
        });

        if (!response.ok) {
            throw new Error(
                `Air quality API returned status ${response.status}`
            );
        }

        const data = await response.json();

        // Validate API response
        if (!data || !data.current) {
            throw new Error("Invalid air quality API response");
        }

        const current = data.current;

        return {
            location: {
                latitude,
                longitude,
                timezone: data.timezone || null
            },

            currentAirQuality: {
                time: current.time ?? null,
                usAqi: current.us_aqi ?? null,
                pm25: current.pm2_5 ?? null,
                pm10: current.pm10 ?? null,
                ozone: current.ozone ?? null,
                nitrogenDioxide: current.nitrogen_dioxide ?? null,
                sulphurDioxide: current.sulphur_dioxide ?? null,
                carbonMonoxide: current.carbon_monoxide ?? null
            }
        };

    } catch (error) {
        throw new Error(
            `Air quality service error: ${error.message}`
        );
    }
};

export default getAirQuality;
