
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
            endDate,
            upcomingOnly,
            page,
            keyword
        } = req.query;

        if (!city || !city.trim()) {
            return res.status(400).json({
                success: false,
                message: "City is required"
            });
        }

        // Validate upcomingOnly
        if (
            upcomingOnly !== undefined &&
            upcomingOnly !== "true" &&
            upcomingOnly !== "false"
        ) {
            return res.status(400).json({
                success: false,
                message: "upcomingOnly must be true or false"
            });
        }

        // Validate page number
        const pageNumber = page === undefined ? 0 : Number(page);

        if (
            !Number.isInteger(pageNumber) ||
            pageNumber < 0 ||
            pageNumber > 999
        ) {
            return res.status(400).json({
                success: false,
                message: "Page must be an integer between 0 and 999"
            });
        }

        // Validate keyword
        if (
            keyword !== undefined &&
            (
                typeof keyword !== "string" ||
                !keyword.trim() ||
                keyword.trim().length > 100
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Keyword must contain 1 to 100 characters"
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

        const onlyUpcoming = upcomingOnly === "true";

        const searchKeyword = keyword
            ? keyword.trim()
            : null;

        const events = await getNearbyEvents(
            city.trim(),
            state?.trim(),
            country?.trim() || "India",
            userLatitude,
            userLongitude,
            maximumDistance,
            selectedEventTypes,
            startDate || null,
            endDate || null,
            onlyUpcoming,
            pageNumber,
            searchKeyword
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
