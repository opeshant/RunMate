
import getAirQuality from "../services/airQualityService.js";
import analyzeAirQualitySafety from "../services/airQualitySafetyService.js";

export const getCurrentAirQuality = async (req, res) => {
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

        const airQualityData = await getAirQuality(
            latitude,
            longitude
        );

        return res.status(200).json({
            success: true,
            airQuality: airQualityData.currentAirQuality
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const getAirQualitySafety = async (req, res) => {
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

        const airQualityData = await getAirQuality(
            latitude,
            longitude
        );

        const safety = analyzeAirQualitySafety(
            airQualityData.currentAirQuality
        );

        return res.status(200).json({
            success: true,
            airQuality: airQualityData.currentAirQuality,
            safety
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
