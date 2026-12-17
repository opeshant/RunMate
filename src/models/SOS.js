
import mongoose from "mongoose";

const sosSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        latitude: {
            type: Number,
            required: true
        },

        longitude: {
            type: Number,
            required: true
        },

        message: {
            type: String,
            default: "Emergency! I need help."
        },

        status: {
            type: String,
            enum: ["active", "resolved", "cancelled"],
            default: "active"
        },

        triggeredAt: {
            type: Date,
            default: Date.now
        },

        resolvedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

const SOS = mongoose.model("SOS", sosSchema);

export default SOS;
