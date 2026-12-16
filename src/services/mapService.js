
const getNearbyRunningPlaces = async (
    latitude,
    longitude,
    radius = 1500
) => {
    try {
        // Validate coordinates
        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
        ) {
            throw new Error("Invalid latitude or longitude");
        }

        // Validate search radius
        if (!Number.isFinite(radius) || radius < 500 || radius > 5000) {
            throw new Error("Radius must be between 500 and 5000 meters");
        }

        // Overpass API query
        const query = `
            [out:json][timeout:25];

            (
                nwr(around:${radius},${latitude},${longitude})
                    ["leisure"~"park|sports_centre|track"];

                way(around:${radius},${latitude},${longitude})
                    ["highway"~"footway|path|pedestrian|track"];
            );

            out center tags;
        `;

        // Alternative Overpass servers
        const endpoints = [
            "https://overpass.private.coffee/api/interpreter",
            "https://ovp.dresel.systems/api-as/interpreter"
        ];

        let data = null;
        let lastError = null;

        // Try each server
        for (const endpoint of endpoints) {
            try {
                const response = await fetch(endpoint, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        "User-Agent": "RunMate/1.0"
                    },
                    body: new URLSearchParams({
                        data: query
                    }),
                    signal: AbortSignal.timeout(35000)
                });

                const responseText = await response.text();

                if (!response.ok) {
                    throw new Error(
                        `HTTP ${response.status}: ${responseText.slice(0, 200)}`
                    );
                }

                try {
                    data = JSON.parse(responseText);
                } catch {
                    throw new Error(
                        `Server returned non-JSON response: ${responseText.slice(0, 200)}`
                    );
                }

                break;

            } catch (error) {
                lastError = error;
            }
        }

        // If all servers fail
        if (!data) {
            throw new Error(
                lastError?.message || "All Overpass servers failed"
            );
        }

        // Extract nearby places
        const places = data.elements.map((element) => {
            return {
                id: element.id,
                name: element.tags?.name || "Unnamed location",
                type:
                    element.tags?.leisure ||
                    element.tags?.highway ||
                    "unknown",
                latitude: element.lat ?? element.center?.lat,
                longitude: element.lon ?? element.center?.lon
            };
        }).filter(
            place =>
                place.latitude !== undefined &&
                place.longitude !== undefined
        );

        // Return results
        return {
            searchRadius: radius,
            totalResults: places.length,
            places
        };

    } catch (error) {
        throw new Error(`Map service error: ${error.message}`);
    }
};

export default getNearbyRunningPlaces;
