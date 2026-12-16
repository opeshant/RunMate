
const estimateRunningTime = (
    distanceInKm,
    paceMinutesPerKm = 6
) => {
    try {
        if (
            !Number.isFinite(distanceInKm) ||
            distanceInKm <= 0
        ) {
            throw new Error("Distance must be greater than zero");
        }

        if (
            !Number.isFinite(paceMinutesPerKm) ||
            paceMinutesPerKm <= 0
        ) {
            throw new Error("Running pace must be greater than zero");
        }

        const totalMinutes = distanceInKm * paceMinutesPerKm;

        const hours = Math.floor(totalMinutes / 60);

        const minutes = Math.floor(totalMinutes % 60);

        const seconds = Math.round(
            (totalMinutes % 1) * 60
        );

        return {
            distanceInKm,
            paceMinutesPerKm,
            estimatedDurationInMinutes: Number(
                totalMinutes.toFixed(2)
            ),
            formattedDuration: `${hours}h ${minutes}m ${seconds}s`
        };

    } catch (error) {
        throw new Error(`Running time estimation error: ${error.message}`);
    }
};

export default estimateRunningTime;

