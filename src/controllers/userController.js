import User from "../models/User.js";

export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user profile",
            error: error.message
        });
    }
};

export const updateRunningPreferences = async (req, res) => {
    try {
        const { preferredDistance, preferredTime, runningLevel } = req.body;

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (preferredDistance !== undefined) {
            user.runningPreferences.preferredDistance = preferredDistance;
        }

        if (preferredTime !== undefined) {
            user.runningPreferences.preferredTime = preferredTime;
        }

        if (runningLevel !== undefined) {
            user.runningPreferences.runningLevel = runningLevel;
        }

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Running preferences updated successfully",
            runningPreferences: user.runningPreferences
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to update running preferences",
            error: error.message
        });
    }
};

export const addEmergencyContact = async (req, res) => {
    try {
        const { name, phone, relationship } = req.body;

        if (!name || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name and phone number are required"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.emergencyContacts.push({
            name,
            phone,
            relationship
        });

        await user.save();

        return res.status(201).json({
            success: true,
            message: "Emergency contact added successfully",
            emergencyContacts: user.emergencyContacts
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to add emergency contact",
            error: error.message
        });
    }
};