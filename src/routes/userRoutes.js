import express from "express";
import { getMyProfile, updateRunningPreferences, addEmergencyContact } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, getMyProfile);
router.put("/preferences", authMiddleware, updateRunningPreferences);
router.post("/emergency-contacts", authMiddleware, addEmergencyContact);

export default router;