
import express from "express";
import {
    getEventDetailsById
} from "../controllers/eventDetailsController.js";

const router = express.Router();

router.get("/:eventId", getEventDetailsById);

export default router;

