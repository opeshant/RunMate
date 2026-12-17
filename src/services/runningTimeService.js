
const estimateRunningTime = (
    distanceInKm,
    paceMinutesPerKm = 6
) => {
    try {
        // Validate distance
        if (
            !Number.isFinite(distanceInKm) ||
            distanceInKm <= 0
        ) {
            throw new Error(
                "Distance must be greater than zero"
            );
        }

        // Validate running pace
        if (
            !Number.isFinite(paceMinutesPerKm) ||
            paceMinutesPerKm <= 0
        ) {
            throw new Error(
                "Running pace must be greater than zero"
            );
        }

        const totalMinutes = distanceInKm * paceMinutesPerKm;

        // Convert total duration into seconds
        const totalSeconds = Math.round(totalMinutes * 60);

        const hours = Math.floor(totalSeconds / 3600);

        const minutes = Math.floor(
            (totalSeconds % 3600) / 60
        );

        const seconds = totalSeconds % 60;

        return {
            distanceInKm,
            paceMinutesPerKm,

            estimatedDurationInMinutes: Number(
                totalMinutes.toFixed(2)
            ),

            formattedDuration: `${hours}h ${minutes}m ${seconds}s`
        };

    } catch (error) {
        throw new Error(
            `Running time estimation error: ${error.message}`
        );
    }
};

export default estimateRunningTime;
