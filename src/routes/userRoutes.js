import express from "express";
import { getMyProfile,
         updateRunningPreferences,
          addEmergencyContact ,
          getEmergencyContacts, 
          deleteEmergencyContact
        } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/me", authMiddleware, getMyProfile);
router.put("/preferences", authMiddleware, updateRunningPreferences);
router.post("/emergency-contacts", authMiddleware, addEmergencyContact);
router.get("/emergency-contacts", authMiddleware, getEmergencyContacts);
router.delete("/emergency-contacts/:contactId", authMiddleware, deleteEmergencyContact);



export default router;