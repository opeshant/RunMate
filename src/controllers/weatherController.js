
import getWeather from "../services/weatherService.js";

export const getCurrentWeather = async (req, res) => {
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
                message: "Please provide valid latitude and longitude"
            });
        }

        const weather = await getWeather(latitude, longitude);

        return res.status(200).json({
            success: true,
            weather
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch weather information",
            error: error.message
        });
    }
};
