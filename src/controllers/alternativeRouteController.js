
import getAlternativeRoutes from "../services/alternativeRouteService.js";

export const getAlternatives = async (req, res) => {
    try {
        const {
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        } = req.query;

        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ].map(Number);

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

        const alternatives = await getAlternativeRoutes(
            ...coordinates
        );

        return res.status(200).json({
            success: true,
            ...alternatives
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
