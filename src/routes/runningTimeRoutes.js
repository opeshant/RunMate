
import express from "express";

import {
    getRunningTimeEstimate
} from "../controllers/runningTimeController.js";

const router = express.Router();

router.get("/estimate", getRunningTimeEstimate);

export default router;
