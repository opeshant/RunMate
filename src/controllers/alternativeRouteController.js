
import getAlternativeRoutes from "../services/alternativeRouteService.js";

export const getAlternatives = async (req, res) => {
    try {
        const {
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        } = req.query;

        // Validate required parameters
        const requiredParameters = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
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
                message: "All start and end coordinates are required"
            });
        }

        // Convert coordinates into numbers
        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ].map(Number);

        // Validate coordinate values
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

        // Fetch alternative routes
        const alternatives = await getAlternativeRoutes(
            ...coordinates
        );

        return res.status(200).json({
            success: true,
            ...alternatives
        });

    } catch (error) {
        console.error("Alternative routes error:", error);

        return res.status(502).json({
            success: false,
            message: "Unable to generate alternative routes",
            error: error.message
        });
    }
};
