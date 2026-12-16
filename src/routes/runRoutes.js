import express from "express";
import { createRun,
    getMyRuns
 } from "../controllers/runController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createRun);
router.get("/" , authMiddleware , getMyRuns);

export default router;