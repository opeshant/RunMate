
import express from "express";

import {
    getRouteComparison
} from "../controllers/routeComparisonController.js";

const router = express.Router();

router.get("/compare", getRouteComparison);

export default router;
