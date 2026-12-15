
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        runningPreferences: {
            preferredDistance: {
                type: Number,
                default: 3
            },

            preferredTime: {
                type: String,
                default: "06:00"
            },

            runningLevel: {
                type: String,
                enum: ["beginner", "intermediate", "advanced"],
                default: "beginner"
            }
        },

        emergencyContacts: [
            {
                name: String,
                phone: String,
                relationship: String
            }
        ],

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const User = mongoose.model("User", userSchema);

export default User;
