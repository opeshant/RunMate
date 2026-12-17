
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

        // Check missing parameters
        const requiredParameters = {
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude,
            preferredDistance
        };

        for (const [key, value] of Object.entries(requiredParameters)) {
            if (
                value === undefined ||
                typeof value !== "string" ||
                value.trim() === ""
            ) {
                return res.status(400).json({
                    success: false,
                    message: `${key} is required`
                });
            }
        }

        // Convert coordinates
        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ].map(Number);

        const preferred = Number(preferredDistance);

        // Validate coordinates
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

        // Validate preferred distance
        if (
            !Number.isFinite(preferred) ||
            preferred <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Preferred distance must be a positive number"
            });
        }

        // Fetch routes, weather and air quality
        const [
            routeData,
            weatherData,
            airQualityData
        ] = await Promise.all([
            getAlternativeRoutes(...coordinates),
            getWeather(coordinates[0], coordinates[1]),
            getAirQuality(coordinates[0], coordinates[1])
        ]);

        // Validate external API responses
        if (
            !routeData ||
            !Array.isArray(routeData.alternatives) ||
            routeData.alternatives.length === 0
        ) {
            throw new Error("No valid alternative routes were returned");
        }

        if (!weatherData?.currentWeather) {
            throw new Error("Weather data is unavailable");
        }

        if (!airQualityData?.currentAirQuality) {
            throw new Error("Air quality data is unavailable");
        }

        // Analyze environmental safety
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

        // Compare routes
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
        console.error(
            "Route comparison error:",
            error.message
        );

        return res.status(502).json({
            success: false,
            message: "Unable to complete route comparison",
            error: error.message
        });
    }
};
