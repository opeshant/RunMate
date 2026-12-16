
import getNearbyRunningPlaces from "../services/mapService.js";

export const getNearbyPlaces = async (req, res) => {
    try {
        const latitude = Number(req.query.latitude);
        const longitude = Number(req.query.longitude);

        const radius = req.query.radius === undefined
            ? 1500
            : Number(req.query.radius);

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

        const nearbyPlaces = await getNearbyRunningPlaces(
            latitude,
            longitude,
            radius
        );

        return res.status(200).json({
            success: true,
            ...nearbyPlaces
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
