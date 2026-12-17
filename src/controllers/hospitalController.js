
import { getNearbyHospitals } from "../services/mapService.js";

export const getHospitals = async (req, res) => {
    try {
        const { latitude, longitude, radius, maxDistance } = req.query;

        // Validate required coordinates
        if (
            latitude === undefined ||
            longitude === undefined ||
            latitude.trim() === "" ||
            longitude.trim() === ""
        ) {
            return res.status(400).json({
                success: false,
                message: "Latitude and longitude are required"
            });
        }

        const userLatitude = Number(latitude);
        const userLongitude = Number(longitude);

        const searchRadius =
            radius === undefined ? 3000 : Number(radius);

        const maximumDistance =
            maxDistance === undefined
                ? null
                : Number(maxDistance);

        // Validate numeric values
        if (
            !Number.isFinite(userLatitude) ||
            !Number.isFinite(userLongitude) ||
            !Number.isFinite(searchRadius) ||
            (
                maximumDistance !== null &&
                !Number.isFinite(maximumDistance)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "All supplied parameters must be valid numbers"
            });
        }

        // Get nearby hospitals
        const result = await getNearbyHospitals(
            userLatitude,
            userLongitude,
            searchRadius,
            maximumDistance
        );

        return res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
