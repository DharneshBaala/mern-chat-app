import express from "express";
import {
  getMessages,
  sendMessage,
  deleteMessage,
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadMessageImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/:conversationId", getMessages);
router.post("/", uploadMessageImage, sendMessage);
router.delete("/:id", deleteMessage);

export default router;
