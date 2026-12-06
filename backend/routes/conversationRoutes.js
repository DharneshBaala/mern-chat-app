import express from "express";
import {
  getConversations,
  accessConversation,
  markConversationAsRead,
  getSharedMedia,
} from "../controllers/conversationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getConversations);
router.post("/", accessConversation);
router.patch("/:id/read", markConversationAsRead);
router.get("/:id/media", getSharedMedia);

export default router;
