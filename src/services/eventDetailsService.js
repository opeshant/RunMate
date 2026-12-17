
const getEventDetails = async (eventId) => {
    try {
        // Validate event ID
        if (
            !eventId ||
            typeof eventId !== "string" ||
            !/^\d+$/.test(eventId)
        ) {
            throw new Error("Valid event ID is required");
        }

        // Check API key
        if (!process.env.AE_API_KEY) {
            throw new Error("AllEvents API key is not configured");
        }

        // AllEvents Event Details API
        const url = "https://developer.allevents.in/v1/get_event";

        const response = await fetch(url, {
            method: "POST",
            headers: {
                "X-API-Key": process.env.AE_API_KEY,
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                event_id: eventId,
                cached: "true"
            }),
            signal: AbortSignal.timeout(45000)
        });

        const data = await response.json();

        // Handle API errors
        if (!response.ok || data.error > 0) {
            throw new Error(
                `AllEvents API error: ${data.message || response.status}`
            );
        }

        // Check whether event details exist
        if (!data.data) {
            throw new Error("Event details are not available");
        }

        return data.data;

    } catch (error) {
        throw new Error(
            `Event details service error: ${error.message}`
        );
    }
};

export default getEventDetails;

