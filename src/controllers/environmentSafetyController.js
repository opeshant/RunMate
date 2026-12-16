
import getWeather from "../services/weatherService.js";
import getAirQuality from "../services/airQualityService.js";

import analyzeWeatherSafety from "../services/weatherSafetyService.js";
import analyzeAirQualitySafety from "../services/airQualitySafetyService.js";
import analyzeEnvironmentSafety from "../services/environmentSafetyService.js";

export const getEnvironmentSafety = async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        if (
            req.query.latitude === undefined ||
            req.query.longitude === undefined ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid latitude and longitude are required"
            });
        }

        // Fetch weather and air quality simultaneously
        const [weatherData, airQualityData] = await Promise.all([
            getWeather(latitude, longitude),
            getAirQuality(latitude, longitude)
        ]);

        // Analyze weather safety
        const weatherSafety = analyzeWeatherSafety(
            weatherData.currentWeather
        );

        // Analyze air quality safety
        const airQualitySafety = analyzeAirQualitySafety(
            airQualityData.currentAirQuality
        );

        // Combine both safety reports
        const environmentSafety = analyzeEnvironmentSafety(
            weatherSafety,
            airQualitySafety
        );

        return res.status(200).json({
            success: true,
            location: weatherData.location,
            weather: weatherData.currentWeather,
            airQuality: airQualityData.currentAirQuality,
            safety: environmentSafety
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
