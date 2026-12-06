import express from "express";
import { searchUsers, getUserById, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", searchUsers);
router.put("/profile", uploadAvatar, updateProfile);
router.get("/:id", getUserById);

export default router;
