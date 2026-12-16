
import express from "express";

import {
    getEnvironmentSafety
} from "../controllers/environmentSafetyController.js";

const router = express.Router();

router.get("/", getEnvironmentSafety);

export default router;
