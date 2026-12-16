import mongoose from "mongoose";

const runSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        plannedDistance: {
            type: Number,
            required: true
        },

        actualDistance: {
            type: Number,
            default: 0
        },

        duration: {
            type: Number,
            default: 0
        },

        startedAt: {
            type: Date
        },

        completedAt: {
            type: Date
        },

        status: {
            type: String,
            enum: ["planned", "active", "completed", "cancelled"],
            default: "planned"
        }
    },
    {
        timestamps: true
    }
);

const Run = mongoose.model("Run", runSchema);

export default Run;