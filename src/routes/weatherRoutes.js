import express from "express";

import {
    getCurrentWeather,
    getWeatherSafety
} from "../controllers/weatherController.js";

const router = express.Router();

router.get("/current", getCurrentWeather);

router.get("/safety", getWeatherSafety);

export default router;