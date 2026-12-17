
import getEventDetails from "../services/eventDetailsService.js";

export const getEventDetailsById = async (req, res) => {
    try {
        const { eventId } = req.params;

        if (!eventId || !/^\d+$/.test(eventId)) {
            return res.status(400).json({
                success: false,
                message: "Valid event ID is required"
            });
        }

        const event = await getEventDetails(eventId);

        return res.status(200).json({
            success: true,
            event
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

