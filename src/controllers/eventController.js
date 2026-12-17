
import getNearbyEvents from "../services/eventService.js";

export const getEvents = async (req, res) => {
    try {
        const { city, state, country } = req.query;

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "City is required"
            });
        }

        const events = await getNearbyEvents(
            city.trim(),
            state?.trim(),
            country?.trim() || "India"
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
