
import getWeather from "../services/weatherService.js";
import getAirQuality from "../services/airQualityService.js";

import analyzeWeatherSafety from "../services/weatherSafetyService.js";
import analyzeAirQualitySafety from "../services/airQualitySafetyService.js";
import analyzeEnvironmentSafety from "../services/environmentSafetyService.js";

import analyzeRouteSafety from "../services/routeSafetyService.js";
import getRunningRoute from "../services/routingService.js";

export const getRouteSafety = async (req, res) => {
    try {
        const {
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude,
            preferredDistance
        } = req.query;

        // Validate required parameters
        const requiredParameters = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude,
            preferredDistance
        ];

        if (
            requiredParameters.some(
                value =>
                    value === undefined ||
                    typeof value !== "string" ||
                    value.trim() === ""
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "All coordinates and preferred distance are required"
            });
        }

        // Convert parameters into numbers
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
                message: "A valid preferred distance is required"
            });
        }

        // Fetch route and environmental information
        const [
            route,
            weatherData,
            airQualityData
        ] = await Promise.all([
            getRunningRoute(...coordinates),
            getWeather(coordinates[0], coordinates[1]),
            getAirQuality(coordinates[0], coordinates[1])
        ]);

        // Validate external API responses
        if (
            !route ||
            !weatherData?.currentWeather ||
            !airQualityData?.currentAirQuality
        ) {
            throw new Error("Incomplete route or environmental data");
        }

        // Analyze weather safety
        const weatherSafety = analyzeWeatherSafety(
            weatherData.currentWeather
        );

        // Analyze air quality safety
        const airQualitySafety = analyzeAirQualitySafety(
            airQualityData.currentAirQuality
        );

        // Combine environmental safety
        const environmentSafety = analyzeEnvironmentSafety(
            weatherSafety,
            airQualitySafety
        );

        // Analyze route safety
        const safety = analyzeRouteSafety(
            route,
            environmentSafety,
            preferred
        );

        return res.status(200).json({
            success: true,
            route,
            environmentSafety,
            safety
        });

    } catch (error) {
        console.error("Route safety error:", error);

        return res.status(502).json({
            success: false,
            message: "Unable to complete route safety analysis",
            error: error.message
        });
    }
};
