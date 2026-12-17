
import SOS from "../models/SOS.js";

export const triggerSOS = async (req, res) => {
    try {
        const { latitude, longitude, message } = req.body;

        // Validate required coordinates
        if (
            latitude === undefined ||
            longitude === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Latitude and longitude are required"
            });
        }

        const userLatitude = Number(latitude);
        const userLongitude = Number(longitude);

        // Validate coordinate values
        if (
            !Number.isFinite(userLatitude) ||
            !Number.isFinite(userLongitude) ||
            userLatitude < -90 ||
            userLatitude > 90 ||
            userLongitude < -180 ||
            userLongitude > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid latitude or longitude"
            });
        }

        // Create SOS alert
        const sos = await SOS.create({
            user: req.userId,
            latitude: userLatitude,
            longitude: userLongitude,
            message: message || "Emergency! I need assistance."
        });

        return res.status(201).json({
            success: true,
            message: "SOS alert created successfully",
            sos
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
