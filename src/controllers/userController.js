
import mongoose from "mongoose";
import User from "../models/User.js";

// Get logged-in user's profile
export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("-password");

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
        console.error("Get profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch user profile"
        });
    }
};

// Update running preferences
export const updateRunningPreferences = async (req, res) => {
    try {
        const {
            preferredDistance,
            preferredTime,
            runningLevel
        } = req.body;

        // Validate preferred distance
        if (preferredDistance !== undefined) {
            if (
                typeof preferredDistance !== "number" ||
                !Number.isFinite(preferredDistance) ||
                preferredDistance <= 0 ||
                preferredDistance > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Preferred distance must be between 0 and 100 km"
                });
            }
        }

        // Validate preferred time
        if (preferredTime !== undefined) {
            if (
                typeof preferredTime !== "string" ||
                !/^([01]\d|2[0-3]):[0-5]\d$/.test(preferredTime)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Preferred time must be in HH:MM format"
                });
            }
        }

        // Validate running level
        if (runningLevel !== undefined) {
            const allowedLevels = [
                "beginner",
                "intermediate",
                "advanced"
            ];

            if (!allowedLevels.includes(runningLevel)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid running level"
                });
            }
        }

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
        console.error("Update preferences error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update running preferences"
        });
    }
};

// Add emergency contact
export const addEmergencyContact = async (req, res) => {
    try {
        const {
            name,
            phone,
            relationship
        } = req.body;

        // Validate name
        if (
            typeof name !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid contact name is required"
            });
        }

        // Validate phone number
        if (
            typeof phone !== "string" ||
            !/^\+?[0-9\s\-()]{7,20}$/.test(phone.trim()) ||
            phone.replace(/\D/g, "").length < 7
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid phone number is required"
            });
        }

        // Validate relationship if provided
        if (
            relationship !== undefined &&
            (
                typeof relationship !== "string" ||
                relationship.trim().length > 50
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid relationship"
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
            name: name.trim(),
            phone: phone.trim(),
            relationship: relationship
                ? relationship.trim()
                : ""
        });

        await user.save();

        return res.status(201).json({
            success: true,
            message: "Emergency contact added successfully",
            emergencyContacts: user.emergencyContacts
        });

    } catch (error) {
        console.error("Add emergency contact error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add emergency contact"
        });
    }
};

// Get emergency contacts
export const getEmergencyContacts = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select("emergencyContacts");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            emergencyContacts: user.emergencyContacts
        });

    } catch (error) {
        console.error("Get emergency contacts error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch emergency contacts"
        });
    }
};

// Delete emergency contact
export const deleteEmergencyContact = async (req, res) => {
    try {
        const { contactId } = req.params;

        // Validate contact ID
        if (!mongoose.isValidObjectId(contactId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid emergency contact ID"
            });
        }

        const user = await User.findById(req.userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const contactExists = user.emergencyContacts.some(
            contact => contact._id.toString() === contactId
        );

        if (!contactExists) {
            return res.status(404).json({
                success: false,
                message: "Emergency contact not found"
            });
        }

        user.emergencyContacts = user.emergencyContacts.filter(
            contact => contact._id.toString() !== contactId
        );

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Emergency contact deleted successfully",
            emergencyContacts: user.emergencyContacts
        });

    } catch (error) {
        console.error("Delete emergency contact error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete emergency contact"
        });
    }
};
