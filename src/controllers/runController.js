import Run from "../models/Run.js";

export const createRun = async (req, res) => {
    try {
        const { plannedDistance } = req.body;

        if (!plannedDistance || plannedDistance <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid planned distance"
            });
        }

        const run = await Run.create({
            user: req.userId,
            plannedDistance
        });

        return res.status(201).json({
            success: true,
            message: "Running session created successfully",
            run
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to create running session",
            error: error.message
        });
    }
};

export const getMyRuns = async (req, res) => {
    try {
        const runs = await Run.find({
            user: req.userId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: runs.length,
            runs
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch running sessions",
            error: error.message
        });
    }
};


export const startRun = async (req, res) => {
    try {
        const { runId } = req.params;

        const run = await Run.findOne({
            _id: runId,
            user: req.userId
        });

        if (!run) {
            return res.status(404).json({
                success: false,
                message: "Running session not found"
            });
        }

        if (run.status !== "planned") {
            return res.status(400).json({
                success: false,
                message: "Only planned runs can be started"
            });
        }

        run.status = "active";
        run.startedAt = new Date();

        await run.save();

        return res.status(200).json({
            success: true,
            message: "Running session started successfully",
            run
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to start running session",
            error: error.message
        });
   
    }
};

export const completeRun = async (req, res) => {
    try {
        const { runId } = req.params;
        const { actualDistance, duration } = req.body;

        if (
            actualDistance === undefined ||
            duration === undefined ||
            actualDistance <= 0 ||
            duration <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid distance and duration"
            });
        }

        const run = await Run.findOne({
            _id: runId,
            user: req.userId
        });

        if (!run) {
            return res.status(404).json({
                success: false,
                message: "Running session not found"
            });
        }

        if (run.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Only active runs can be completed"
            });
        }

        run.actualDistance = actualDistance;
        run.duration = duration;
        run.status = "completed";
        run.completedAt = new Date();

        await run.save();

        return res.status(200).json({
            success: true,
            message: "Running session completed successfully",
            run
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to complete running session",
            error: error.message
        });
    }
};

export const cancelRun = async (req, res) => {
    try {
        const { runId } = req.params;

        const run = await Run.findOne({
            _id: runId,
            user: req.userId
        });

        if (!run) {
            return res.status(404).json({
                success: false,
                message: "Running session not found"
            });
        }

        if (run.status !== "planned") {
            return res.status(400).json({
                success: false,
                message: "Only planned runs can be cancelled"
            });
        }

        run.status = "cancelled";

        await run.save();

        return res.status(200).json({
            success: true,
            message: "Running session cancelled successfully",
            run
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to cancel running session",
            error: error.message
        });
    }
};
