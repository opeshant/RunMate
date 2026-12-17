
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

        // Validate city
        if (
            typeof city !== "string" ||
            !city.trim() ||
            city.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid city is required"
            });
        }

        // Validate state and country
        if (
            state !== undefined &&
            (typeof state !== "string" || !state.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid state"
            });
        }

        if (
            country !== undefined &&
            (typeof country !== "string" || !country.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid country"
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
        if (
            page !== undefined &&
            (
                typeof page !== "string" ||
                !page.trim()
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page number"
            });
        }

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

        // Latitude and longitude must be provided together
        if (
            (latitude === undefined) !==
            (longitude === undefined)
        ) {
            return res.status(400).json({
                success: false,
                message: "Both latitude and longitude are required together"
            });
        }

        let userLatitude = null;
        let userLongitude = null;

        if (
            latitude !== undefined &&
            longitude !== undefined
        ) {
            if (
                typeof latitude !== "string" ||
                typeof longitude !== "string" ||
                !latitude.trim() ||
                !longitude.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Valid latitude and longitude are required"
                });
            }

            userLatitude = Number(latitude);
            userLongitude = Number(longitude);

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
        }

        // Validate maximum distance
        let maximumDistance = null;

        if (maxDistance !== undefined) {
            if (
                typeof maxDistance !== "string" ||
                !maxDistance.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid maximum distance"
                });
            }

            maximumDistance = Number(maxDistance);

            if (
                !Number.isFinite(maximumDistance) ||
                maximumDistance <= 0 ||
                maximumDistance > 500
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum distance must be between 0 and 500 km"
                });
            }
        }

        // Validate event types
        let selectedEventTypes = [];

        if (eventTypes !== undefined) {
            if (
                typeof eventTypes !== "string" ||
                !eventTypes.trim()
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid event types"
                });
            }

            selectedEventTypes = eventTypes
                .split(",")
                .map(type => type.trim().toLowerCase());

            if (
                selectedEventTypes.some(
                    type => !type || type.length > 50
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Event types must contain valid values"
                });
            }
        }

        // Validate dates
        if (
            startDate !== undefined &&
            (
                typeof startDate !== "string" ||
                !startDate.trim() ||
                !Number.isFinite(Date.parse(startDate))
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid start date"
            });
        }

        if (
            endDate !== undefined &&
            (
                typeof endDate !== "string" ||
                !endDate.trim() ||
                !Number.isFinite(Date.parse(endDate))
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid end date"
            });
        }

        if (
            startDate !== undefined &&
            endDate !== undefined &&
            new Date(startDate) > new Date(endDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date"
            });
        }

        const onlyUpcoming = upcomingOnly === "true";

        const searchKeyword = keyword
            ? keyword.trim()
            : null;

        // Fetch nearby events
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
        console.error("Event discovery error:", error);

        return res.status(502).json({
            success: false,
            message: "Unable to fetch nearby events",
            error: error.message
        });
    }
};
