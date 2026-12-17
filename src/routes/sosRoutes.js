
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
    triggerSOS,
    getSOSHistory,
    getActiveSOS,
    resolveSOS,
    cancelSOS
} from "../controllers/sosController.js";

const router = express.Router();

router.post("/trigger", authMiddleware, triggerSOS);

router.get("/history", authMiddleware, getSOSHistory);

router.get("/active", authMiddleware, getActiveSOS);

router.patch("/:id/resolve", authMiddleware, resolveSOS);

router.patch("/:id/cancel", authMiddleware, cancelSOS);

export default router;
