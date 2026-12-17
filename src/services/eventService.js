
const getNearbyEvents = async (
    city,
    state,
    country = "India"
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

        // Filter relevant events
        const filteredEvents = events.filter((event) => {
            const eventText = [
                event.eventname || "",
                ...(event.categories || [])
            ].join(" ").toLowerCase();

            return relevantKeywords.some((keyword) =>
                eventText.includes(keyword)
            );
        });

        // Remove duplicate events using event_id
        const uniqueEvents = [
            ...new Map(
                filteredEvents.map((event) => [
                    event.event_id,
                    event
                ])
            ).values()
        ];

        return {
            city,
            state,
            country,
            totalEvents: uniqueEvents.length,
            events: uniqueEvents
        };

    } catch (error) {
        throw new Error(`Event service error: ${error.message}`);
    }
};

export default getNearbyEvents;
