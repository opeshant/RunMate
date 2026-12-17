
import calculateDistance from "./distanceService.js";

const getNearbyEvents = async (
    city,
    state,
    country = "India",
    userLatitude = null,
    userLongitude = null,
    maxDistance = null,
    eventTypes = [],
    startDate = null,
    endDate = null
) => {
    try {
        if (
            !city ||
            typeof city !== "string" ||
            !country ||
            typeof country !== "string"
        ) {
            throw new Error("Valid city and country are required");
        }

        // Validate user coordinates
        if (
            (userLatitude !== null || userLongitude !== null) &&
            (
                !Number.isFinite(userLatitude) ||
                !Number.isFinite(userLongitude) ||
                userLatitude < -90 ||
                userLatitude > 90 ||
                userLongitude < -180 ||
                userLongitude > 180
            )
        ) {
            throw new Error("Valid user coordinates are required");
        }

        // Validate maximum distance
        if (
            maxDistance !== null &&
            (
                !Number.isFinite(maxDistance) ||
                maxDistance <= 0
            )
        ) {
            throw new Error("Maximum distance must be a positive number");
        }

        if (
            maxDistance !== null &&
            (userLatitude === null || userLongitude === null)
        ) {
            throw new Error(
                "User coordinates are required for distance filtering"
            );
        }

        // Validate event types
        const allowedEventTypes = [
            "running",
            "marathon",
            "yoga",
            "fitness",
            "cycling",
            "sports",
            "football",
            "badminton",
            "cricket",
            "basketball",
            "swimming",
            "tennis",
            "trekking",
            "hiking",
            "walking",
            "athletics",
            "workout",
            "health"
        ];

        if (!Array.isArray(eventTypes)) {
            throw new Error("Event types must be an array");
        }

        const selectedEventTypes = eventTypes.map((type) =>
            String(type).trim().toLowerCase()
        );

        const invalidTypes = selectedEventTypes.filter(
            (type) => !allowedEventTypes.includes(type)
        );

        if (invalidTypes.length > 0) {
            throw new Error(
                `Invalid event types: ${invalidTypes.join(", ")}`
            );
        }

        // Validate date range
        const parsedStartDate = startDate
            ? Date.parse(startDate)
            : null;

        const parsedEndDate = endDate
            ? Date.parse(endDate)
            : null;

        if (
            startDate !== null &&
            !Number.isFinite(parsedStartDate)
        ) {
            throw new Error("Invalid start date");
        }

        if (
            endDate !== null &&
            !Number.isFinite(parsedEndDate)
        ) {
            throw new Error("Invalid end date");
        }

        if (
            parsedStartDate !== null &&
            parsedEndDate !== null &&
            parsedStartDate > parsedEndDate
        ) {
            throw new Error("Start date cannot be after end date");
        }

        if (!process.env.AE_API_KEY) {
            throw new Error("AllEvents API key is not configured");
        }

        const url = new URL(
            "https://developer.allevents.in/v1/events/list_es"
        );

        url.search = new URLSearchParams({
            city,
            state: state || "",
            country,
            reqRows: "50",
            page: "0",
            cached: "true"
        }).toString();

        const response = await fetch(url, {
            method: "GET",
            headers: {
                "X-API-Key": process.env.AE_API_KEY
            },
            signal: AbortSignal.timeout(45000)
        });

        const data = await response.json();

        if (!response.ok || data.error > 0) {
            throw new Error(
                `AllEvents API error: ${data.code || response.status}`
            );
        }

        const events = data.data || [];

        // Categories relevant to RunMate
        const relevantKeywords = [
            "running",
            "run",
            "marathon",
            "fitness",
            "yoga",
            "sports",
            "cycling",
            "trekking",
            "outdoor",
            "walking",
            "athletics",
            "workout",
            "health"
        ];

        // Filter events relevant to RunMate
        const filteredEvents = events.filter((event) => {
            const eventText = [
                event.eventname || "",
                ...(event.categories || [])
            ].join(" ").toLowerCase();

            return relevantKeywords.some((keyword) =>
                eventText.includes(keyword)
            );
        });

        // Apply event type filtering
        const typeFilteredEvents = selectedEventTypes.length > 0
            ? filteredEvents.filter((event) => {
                const categories = (event.categories || []).map(
                    (category) => category.toLowerCase()
                );

                return selectedEventTypes.some((type) =>
                    categories.includes(type)
                );
            })
            : filteredEvents;

        // Remove duplicate events
        const uniqueEvents = [
            ...new Map(
                typeFilteredEvents.map((event) => [
                    event.event_id,
                    event
                ])
            ).values()
        ];

        // Apply date filtering
        const dateFilteredEvents = uniqueEvents.filter((event) => {
            const eventStart = Number(event.start_ts) * 1000;
            const eventEnd = Number(event.end_ts) * 1000;

            if (
                !Number.isFinite(eventStart) ||
                !Number.isFinite(eventEnd)
            ) {
                return false;
            }

            const startsBeforeEnd =
                parsedEndDate === null ||
                eventStart <= parsedEndDate;

            const endsAfterStart =
                parsedStartDate === null ||
                eventEnd >= parsedStartDate;

            return startsBeforeEnd && endsAfterStart;
        });

        // Calculate distance from runner to each event
        const eventsWithDistance = dateFilteredEvents.map((event) => {
            const venueLatitude = Number(event.venue?.latitude);
            const venueLongitude = Number(event.venue?.longitude);

            let distance = null;

            if (
                userLatitude !== null &&
                userLongitude !== null &&
                event.venue?.latitude !== null &&
                event.venue?.latitude !== undefined &&
                event.venue?.longitude !== null &&
                event.venue?.longitude !== undefined &&
                Number.isFinite(venueLatitude) &&
                Number.isFinite(venueLongitude) &&
                venueLatitude >= -90 &&
                venueLatitude <= 90 &&
                venueLongitude >= -180 &&
                venueLongitude <= 180
            ) {
                distance = calculateDistance(
                    userLatitude,
                    userLongitude,
                    venueLatitude,
                    venueLongitude
                );
            }

            return {
                ...event,
                distanceFromUser: distance
            };
        });

        // Apply maximum distance filter
        let finalEvents = eventsWithDistance;

        if (maxDistance !== null) {
            finalEvents = finalEvents.filter((event) => {
                return (
                    event.distanceFromUser !== null &&
                    event.distanceFromUser.distanceInKm <= maxDistance
                );
            });
        }

        // Sort events by distance
        if (
            userLatitude !== null &&
            userLongitude !== null
        ) {
            finalEvents.sort((a, b) => {
                if (!a.distanceFromUser) return 1;
                if (!b.distanceFromUser) return -1;

                return (
                    a.distanceFromUser.distanceInKm -
                    b.distanceFromUser.distanceInKm
                );
            });
        }

        return {
            city,
            state,
            country,
            maxDistance,
            eventTypes: selectedEventTypes,
            startDate,
            endDate,
            totalEvents: finalEvents.length,
            events: finalEvents
        };

    } catch (error) {
        throw new Error(`Event service error: ${error.message}`);
    }
};

export default getNearbyEvents;
