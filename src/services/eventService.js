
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
    endDate = null,
    upcomingOnly = false,
    page = 0,
    keyword = null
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

        // Validate upcomingOnly
        if (typeof upcomingOnly !== "boolean") {
            throw new Error("upcomingOnly must be a boolean");
        }

        // Validate page
        if (
            !Number.isInteger(page) ||
            page < 0 ||
            page > 999
        ) {
            throw new Error(
                "Page must be an integer between 0 and 999"
            );
        }

        // Validate keyword
        if (
            keyword !== null &&
            (
                typeof keyword !== "string" ||
                !keyword.trim() ||
                keyword.trim().length > 100
            )
        ) {
            throw new Error(
                "Keyword must contain 1 to 100 characters"
            );
        }

        const normalizedKeyword = keyword
            ? keyword.trim().toLowerCase()
            : null;

        // Strict date validation (YYYY-MM-DD)
        const parseDate = (date, fieldName, isEndDate = false) => {
            if (date === null) {
                return null;
            }

            if (
                typeof date !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(date)
            ) {
                throw new Error(
                    `${fieldName} must be in YYYY-MM-DD format`
                );
            }

            const [year, month, day] = date.split("-").map(Number);

            // Validate actual calendar date
            const calendarDate = new Date(
                Date.UTC(year, month - 1, day)
            );

            if (
                calendarDate.getUTCFullYear() !== year ||
                calendarDate.getUTCMonth() !== month - 1 ||
                calendarDate.getUTCDate() !== day
            ) {
                throw new Error(`Invalid ${fieldName}`);
            }

            // Interpret date as midnight IST
            const parsedDate = new Date(
                `${date}T00:00:00+05:30`
            );

            // Include the complete end date
            if (isEndDate) {
                parsedDate.setTime(
                    parsedDate.getTime() + 86400000 - 1
                );
            }

            return parsedDate.getTime();
        };

        const parsedStartDate = parseDate(
            startDate,
            "Start date"
        );

        const parsedEndDate = parseDate(
            endDate,
            "End date",
            true
        );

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

        // AllEvents API URL
        const url = new URL(
            "https://developer.allevents.in/v1/events/list_es"
        );

        url.search = new URLSearchParams({
            city,
            state: state || "",
            country,
            reqRows: "10",
            page: String(page),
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

        // Apply keyword filtering
        const keywordFilteredEvents = normalizedKeyword
            ? typeFilteredEvents.filter((event) => {
                const searchableText = [
                    event.eventname || "",
                    event.venue?.full_address || "",
                    event.venue?.name || "",
                    ...(event.categories || [])
                ].join(" ").toLowerCase();

                return searchableText.includes(normalizedKeyword);
            })
            : typeFilteredEvents;

        // Remove duplicate events
        const uniqueEvents = [
            ...new Map(
                keywordFilteredEvents.map((event) => [
                    event.event_id,
                    event
                ])
            ).values()
        ];

        // Get current timestamp in seconds
        const currentTimestamp = Math.floor(Date.now() / 1000);

        // Apply date and upcoming event filtering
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

            // Exclude events that have already ended
            const isUpcoming =
                !upcomingOnly ||
                Number(event.end_ts) >= currentTimestamp;

            return (
                startsBeforeEnd &&
                endsAfterStart &&
                isUpcoming
            );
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

        // Sort events by date first, then by distance
        finalEvents.sort((a, b) => {
            const dateA = Number(a.start_ts);
            const dateB = Number(b.start_ts);

            // Earliest event comes first
            if (dateA !== dateB) {
                return dateA - dateB;
            }

            // If dates are equal, sort by distance
            if (
                userLatitude !== null &&
                userLongitude !== null
            ) {
                if (!a.distanceFromUser) return 1;
                if (!b.distanceFromUser) return -1;

                return (
                    a.distanceFromUser.distanceInKm -
                    b.distanceFromUser.distanceInKm
                );
            }

            return 0;
        });

        return {
            city,
            state,
            country,
            maxDistance,
            eventTypes: selectedEventTypes,
            startDate,
            endDate,
            upcomingOnly,
            page,
            keyword: normalizedKeyword,
            totalEvents: finalEvents.length,
            events: finalEvents
        };

    } catch (error) {
        throw new Error(`Event service error: ${error.message}`);
    }
};

export default getNearbyEvents;
