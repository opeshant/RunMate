
import express from "express";
import { getHospitals } from "../controllers/hospitalController.js";

const router = express.Router();

router.get("/nearby", getHospitals);

export default router;
