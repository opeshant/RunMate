
import express from "express";

import {
    getDistance
} from "../controllers/distanceController.js";

const router = express.Router();

router.get("/calculate", getDistance);

export default router;

