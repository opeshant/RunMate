
import express from "express";

import {
    getNearbyPlaces
} from "../controllers/mapController.js";

const router = express.Router();

router.get("/nearby", getNearbyPlaces);

export default router;
