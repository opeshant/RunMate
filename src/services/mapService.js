
import calculateDistance from "./distanceService.js";

const OVERPASS_ENDPOINTS = [
    "https://overpass.private.coffee/api/interpreter",
    "https://ovp.dresel.systems/api-as/interpreter"
];

// Reusable Overpass API request
const fetchOverpassData = async (query) => {
    let lastError = null;

    for (const endpoint of OVERPASS_ENDPOINTS) {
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
                return JSON.parse(responseText);
            } catch {
                throw new Error(
                    `Server returned non-JSON response: ${responseText.slice(0, 200)}`
                );
            }

        } catch (error) {
            lastError = error;
        }
    }

    throw new Error(
        lastError?.message || "All Overpass servers failed"
    );
};

// Validate coordinates
const validateCoordinates = (latitude, longitude) => {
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
};

// Existing nearby running places service
const getNearbyRunningPlaces = async (
    latitude,
    longitude,
    radius = 1500
) => {
    try {
        validateCoordinates(latitude, longitude);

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

            out center tags;
        `;

        const data = await fetchOverpassData(query);

        const places = data.elements.map((element) => ({
            id: element.id,
            name: element.tags?.name || "Unnamed location",
            type:
                element.tags?.leisure ||
                element.tags?.highway ||
                "unknown",
            latitude: element.lat ?? element.center?.lat,
            longitude: element.lon ?? element.center?.lon
        })).filter(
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

// Nearby hospitals and emergency facilities service
const getNearbyHospitals = async (
    latitude,
    longitude,
    radius = 3000,
    maxDistance = null
) => {
    try {
        // Validate coordinates
        validateCoordinates(latitude, longitude);

        // Validate search radius
        if (!Number.isFinite(radius) || radius < 500 || radius > 10000) {
            throw new Error(
                "Hospital search radius must be between 500 and 10000 meters"
            );
        }

        // Validate maximum distance in kilometres
        if (
            maxDistance !== null &&
            (
                !Number.isFinite(maxDistance) ||
                maxDistance <= 0 ||
                maxDistance * 1000 > radius
            )
        ) {
            throw new Error(
                "Maximum distance must be positive and cannot exceed the search radius"
            );
        }

        // Search hospitals, clinics and emergency facilities
        const query = `
            [out:json][timeout:25];

            (
                nwr(around:${radius},${latitude},${longitude})
                    ["amenity"~"hospital|clinic"];

                nwr(around:${radius},${latitude},${longitude})
                    ["emergency"="yes"];
            );

            out center tags;
        `;

        const data = await fetchOverpassData(query);

        // Extract hospital information
        const hospitalMap = new Map();

        for (const element of data.elements) {
            const tags = element.tags || {};

            const hospitalLatitude = Number(
                element.lat ?? element.center?.lat
            );

            const hospitalLongitude = Number(
                element.lon ?? element.center?.lon
            );

            // Skip invalid coordinates
            if (
                !Number.isFinite(hospitalLatitude) ||
                !Number.isFinite(hospitalLongitude) ||
                hospitalLatitude < -90 ||
                hospitalLatitude > 90 ||
                hospitalLongitude < -180 ||
                hospitalLongitude > 180
            ) {
                continue;
            }

            // Calculate straight-line distance
            const distance = calculateDistance(
                latitude,
                longitude,
                hospitalLatitude,
                hospitalLongitude
            );

            if (!distance) {
                continue;
            }

            // Apply maximum-distance filtering
            if (
                maxDistance !== null &&
                distance.distanceInKm > maxDistance
            ) {
                continue;
            }

            const hospital = {
                id: element.id,
                name: tags.name || "Unnamed medical facility",
                type: tags.amenity || "emergency_facility",
                emergencyServices:
                    tags.emergency === "yes" ||
                    tags.emergency === "24/7",
                phone: tags.phone ||
                    tags["contact:phone"] ||
                    null,
                address: [
                    tags["addr:housenumber"],
                    tags["addr:street"],
                    tags["addr:city"]
                ].filter(Boolean).join(", ") || null,
                openingHours: tags.opening_hours || null,
                latitude: hospitalLatitude,
                longitude: hospitalLongitude,
                distanceFromUser: distance
            };

            hospitalMap.set(
                `${element.type}_${element.id}`,
                hospital
            );
        }

        // Convert map into array
        const hospitals = Array.from(hospitalMap.values());

        // Sort nearest hospitals first
        hospitals.sort((a, b) =>
            a.distanceFromUser.distanceInKm -
            b.distanceFromUser.distanceInKm
        );

        return {
            searchRadius: radius,
            maxDistance,
            distanceUnit: "kilometres",
            totalHospitals: hospitals.length,
            hospitals
        };

    } catch (error) {
        throw new Error(`Hospital service error: ${error.message}`);
    }
};

export {
    getNearbyRunningPlaces,
    getNearbyHospitals
};

export default getNearbyRunningPlaces;
