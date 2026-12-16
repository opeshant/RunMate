
import express from "express";

import {
    getAlternatives
} from "../controllers/alternativeRouteController.js";

const router = express.Router();

router.get("/alternatives", getAlternatives);

export default router;
