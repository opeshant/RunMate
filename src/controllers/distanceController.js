
import calculateDistance from "../services/distanceService.js";

export const getDistance = async (req, res) => {
    try {
        const startLatitude = Number(req.query.startLatitude);
        const startLongitude = Number(req.query.startLongitude);

        const endLatitude = Number(req.query.endLatitude);
        const endLongitude = Number(req.query.endLongitude);

        const coordinates = [
            req.query.startLatitude,
            req.query.startLongitude,
            req.query.endLatitude,
            req.query.endLongitude
        ];

        if (
            coordinates.some(value => value === undefined) ||
            ![
                startLatitude,
                startLongitude,
                endLatitude,
                endLongitude
            ].every(Number.isFinite)
        ) {
            return res.status(400).json({
                success: false,
                message: "All four coordinates are required and must be valid numbers"
            });
        }

        const result = calculateDistance(
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        );

        return res.status(200).json({
            success: true,
            start: {
                latitude: startLatitude,
                longitude: startLongitude
            },
            end: {
                latitude: endLatitude,
                longitude: endLongitude
            },
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
