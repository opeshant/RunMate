
const calculateDistance = (
    startLatitude,
    startLongitude,
    endLatitude,
    endLongitude
) => {
    try {
        const coordinates = [
            startLatitude,
            startLongitude,
            endLatitude,
            endLongitude
        ];

        if (
            !coordinates.every(Number.isFinite) ||
            startLatitude < -90 ||
            startLatitude > 90 ||
            endLatitude < -90 ||
            endLatitude > 90 ||
            startLongitude < -180 ||
            startLongitude > 180 ||
            endLongitude < -180 ||
            endLongitude > 180
        ) {
            throw new Error("Invalid coordinates");
        }

        // Earth's radius in kilometers
        const earthRadius = 6371;

        // Convert degrees into radians
        const toRadians = (degrees) => {
            return degrees * (Math.PI / 180);
        };

        const lat1 = toRadians(startLatitude);
        const lat2 = toRadians(endLatitude);

        const deltaLat = toRadians(
            endLatitude - startLatitude
        );

        const deltaLon = toRadians(
            endLongitude - startLongitude
        );

        // Haversine formula
        const a =
            Math.sin(deltaLat / 2) ** 2 +
            Math.cos(lat1) *
            Math.cos(lat2) *
            Math.sin(deltaLon / 2) ** 2;

        const c = 2 * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
        );

        const distance = earthRadius * c;

        return {
            distanceInKm: Number(distance.toFixed(2)),
            distanceInMeters: Number((distance * 1000).toFixed(2))
        };

    } catch (error) {
        throw new Error(`Distance calculation error: ${error.message}`);
    }
};

export default calculateDistance;
