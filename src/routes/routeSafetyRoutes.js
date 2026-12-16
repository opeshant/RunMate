
import express from "express";

import {
    getRouteSafety
} from "../controllers/routeSafetyController.js";

const router = express.Router();

router.get("/check", getRouteSafety);

export default router;

