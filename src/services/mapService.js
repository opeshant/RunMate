
const getNearbyRunningPlaces = async (
    latitude,
    longitude,
    radius = 1500
) => {
    try {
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

        if (!Number.isFinite(radius) || radius < 500 || radius > 5000) {
            throw new Error("Radius must be between 500 and 5000 meters");
        }

        const query = `
            [out:json][timeout:25];

            (
                nwr(around:${radius},${latitude},${longitude})
                    ["leisure"~"park|sports_centre|track"];

                way(around:${radius},${latitude},${longitude})
                    ["highway"~"footway|path|pedestrian|track"];
            );

            out center tags 30;
        `;

        const url = new URL(
            "https://overpass-api.de/api/interpreter"
        );

        url.searchParams.set("data", query);

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Failed to fetch nearby map data");
        }

        const data = await response.json();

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
