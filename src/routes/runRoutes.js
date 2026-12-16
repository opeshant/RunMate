import express from "express";
import { createRun } from "../controllers/runController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, createRun);

export default router;