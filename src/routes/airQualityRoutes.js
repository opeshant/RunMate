
import express from "express";

import {
    getCurrentAirQuality,
    getAirQualitySafety
} from "../controllers/airQualityController.js";

const router = express.Router();

router.get("/current", getCurrentAirQuality);
router.get("/safety", getAirQualitySafety);

export default router;
