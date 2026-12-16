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
