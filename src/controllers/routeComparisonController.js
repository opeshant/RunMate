
import getAlternativeRoutes from "../services/alternativeRouteService.js";

import getWeather from "../services/weatherService.js";
import getAirQuality from "../services/airQualityService.js";

import analyzeWeatherSafety from "../services/weatherSafetyService.js";
import analyzeAirQualitySafety from "../services/airQualitySafetyService.js";
import analyzeEnvironmentSafety from "../services/environmentSafetyService.js";

import compareRoutes from "../services/routeComparisonService.js";

export const getRouteComparison = async (req, res) => {
    try {
        const {
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude,
            preferredDistance
        } = req.query;

        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ].map(Number);

        const preferred = Number(preferredDistance);

        if (
            !coordinates.every(Number.isFinite) ||
            coordinates[0] < -90 || coordinates[0] > 90 ||
            coordinates[2] < -90 || coordinates[2] > 90 ||
            coordinates[1] < -180 || coordinates[1] > 180 ||
            coordinates[3] < -180 || coordinates[3] > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid start and end coordinates are required"
            });
        }

        if (!Number.isFinite(preferred) || preferred <= 0) {
            return res.status(400).json({
                success: false,
                message: "A valid preferred distance is required"
            });
        }

        const [
            routeData,
            weatherData,
            airQualityData
        ] = await Promise.all([
            getAlternativeRoutes(...coordinates),
            getWeather(coordinates[0], coordinates[1]),
            getAirQuality(coordinates[0], coordinates[1])
        ]);

        const weatherSafety = analyzeWeatherSafety(
            weatherData.currentWeather
        );

        const airQualitySafety = analyzeAirQualitySafety(
            airQualityData.currentAirQuality
        );

        const environmentSafety = analyzeEnvironmentSafety(
            weatherSafety,
            airQualitySafety
        );

        const comparison = compareRoutes(
            routeData.alternatives,
            environmentSafety,
            preferred
        );

        return res.status(200).json({
            success: true,
            environmentSafety,
            comparison
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

