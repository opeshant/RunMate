
import estimateRunningTime from "../services/runningTimeService.js";

export const getRunningTimeEstimate = async (req, res) => {
    try {
        const distanceInKm = Number(req.query.distanceInKm);

        const paceMinutesPerKm =
            req.query.paceMinutesPerKm === undefined
                ? 6
                : Number(req.query.paceMinutesPerKm);

        if (
            req.query.distanceInKm === undefined ||
            !Number.isFinite(distanceInKm) ||
            distanceInKm <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid distance greater than zero is required"
            });
        }

        if (
            !Number.isFinite(paceMinutesPerKm) ||
            paceMinutesPerKm <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Running pace must be greater than zero"
            });
        }

        const estimate = estimateRunningTime(
            distanceInKm,
            paceMinutesPerKm
        );

        return res.status(200).json({
            success: true,
            estimate
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
