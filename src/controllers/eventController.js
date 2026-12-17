
import getNearbyEvents from "../services/eventService.js";

export const getEvents = async (req, res) => {
    try {
        const {
            city,
            state,
            country,
            latitude,
            longitude,
            maxDistance,
            eventTypes,
            startDate,
            endDate
        } = req.query;

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "City is required"
            });
        }

        const userLatitude =
            latitude !== undefined ? Number(latitude) : null;

        const userLongitude =
            longitude !== undefined ? Number(longitude) : null;

        const maximumDistance =
            maxDistance !== undefined ? Number(maxDistance) : null;

        // Accept comma-separated event types
        const selectedEventTypes = eventTypes
            ? eventTypes.split(",").map((type) => type.trim())
            : [];

        const events = await getNearbyEvents(
            city.trim(),
            state?.trim(),
            country?.trim() || "India",
            userLatitude,
            userLongitude,
            maximumDistance,
            selectedEventTypes,
            startDate || null,
            endDate || null
        );

        return res.status(200).json({
            success: true,
            ...events
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
