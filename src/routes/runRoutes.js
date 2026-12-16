import express from "express";
import { createRun,
    getMyRuns,
    startRun,
    completeRun
 } from "../controllers/runController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createRun);
router.get("/" , authMiddleware , getMyRuns);
router.patch("/:runId/start", authMiddleware, startRun);
router.patch("/:runId/complete", authMiddleware, completeRun);

export default router;