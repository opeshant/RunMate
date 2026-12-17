
import mongoose from "mongoose";
import SOS from "../models/SOS.js";
import User from "../models/User.js";

export const triggerSOS = async (req, res) => {
    try {
        const { latitude, longitude, message } = req.body;

        if (
            latitude === undefined ||
            longitude === undefined ||
            latitude === "" ||
            longitude === "" ||
            !Number.isFinite(Number(latitude)) ||
            !Number.isFinite(Number(longitude))
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid latitude and longitude are required"
            });
        }

        const lat = Number(latitude);
        const lng = Number(longitude);

        if (
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid GPS coordinates"
            });
        }

        const user = await User.findById(req.userId).select(
            "name emergencyContacts"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const existingSOS = await SOS.findOne({
            user: req.userId,
            status: "active"
        });

        if (existingSOS) {
            return res.status(409).json({
                success: false,
                message: "You already have an active SOS alert",
                sos: existingSOS
            });
        }

        const sos = await SOS.create({
            user: req.userId,
            latitude: lat,
            longitude: lng,
            message: message || "Emergency! I need help."
        });

        const mapsLink =
            `https://www.google.com/maps?q=${lat},${lng}`;

        const shareMessage = [
            "🚨 RUNMATE EMERGENCY SOS 🚨",
            "",
            `${user.name || "A RunMate user"} needs help!`,
            "",
            message || "I am in an emergency. Please contact me immediately.",
            "",
            `My current location: ${mapsLink}`,
            "",
            `Latitude: ${lat}`,
            `Longitude: ${lng}`,
            "",
            "Please respond as soon as possible."
        ].join("\n");

        return res.status(201).json({
            success: true,
            message: "SOS alert created successfully",
            sos,
            shareMessage,
            mapsLink,
            emergencyContacts: user.emergencyContacts || []
        });

    } catch (error) {
        console.error("Trigger SOS Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to trigger SOS",
            error: error.message
        });
    }
};


export const getSOSHistory = async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(Number(req.query.limit) || 20, 1),
            100
        );

        const history = await SOS.find({
            user: req.userId
        })
            .sort({ createdAt: -1 })
            .limit(limit);

        return res.status(200).json({
            success: true,
            total: history.length,
            history
        });

    } catch (error) {
        console.error("SOS History Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch SOS history"
        });
    }
};


export const getActiveSOS = async (req, res) => {
    try {
        const activeSOS = await SOS.findOne({
            user: req.userId,
            status: "active"
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            activeSOS
        });

    } catch (error) {
        console.error("Get Active SOS Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch active SOS"
        });
    }
};


export const resolveSOS = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid SOS ID"
            });
        }

        const sos = await SOS.findOne({
            _id: id,
            user: req.userId
        });

        if (!sos) {
            return res.status(404).json({
                success: false,
                message: "SOS alert not found"
            });
        }

        if (sos.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "This SOS alert is not active"
            });
        }

        sos.status = "resolved";
        sos.resolvedAt = new Date();

        await sos.save();

        return res.status(200).json({
            success: true,
            message: "SOS alert resolved successfully",
            sos
        });

    } catch (error) {
        console.error("Resolve SOS Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to resolve SOS"
        });
    }
};


export const cancelSOS = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid SOS ID"
            });
        }

        const sos = await SOS.findOne({
            _id: id,
            user: req.userId
        });

        if (!sos) {
            return res.status(404).json({
                success: false,
                message: "SOS alert not found"
            });
        }

        if (sos.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "This SOS alert is not active"
            });
        }

        sos.status = "cancelled";
        sos.resolvedAt = new Date();

        await sos.save();

        return res.status(200).json({
            success: true,
            message: "SOS alert cancelled successfully",
            sos
        });

    } catch (error) {
        console.error("Cancel SOS Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel SOS"
        });
    }
};
