import express from "express";
import { createRun,
    getMyRuns,
    startRun,
    completeRun,
    cancelRun
 } from "../controllers/runController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createRun);
router.get("/" , authMiddleware , getMyRuns);
router.patch("/:runId/start", authMiddleware, startRun);
router.patch("/:runId/complete", authMiddleware, completeRun);
router.patch("/:runId/cancel", authMiddleware, cancelRun);

export default router;