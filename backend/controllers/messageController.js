import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { emitToUser, isUserOnline } from "../socket/socketHandler.js";
import { formatConversationForUser } from "./conversationController.js";

const PARTICIPANT_FIELDS = "fullName username email avatar bio isOnline lastSeen";

/**
 * @desc    Get paginated message history for a conversation
 * @route   GET /api/messages/:conversationId?page=1&limit=30
 * @access  Private
 */
export const getMessages = async (req, res, next) => {
  try {
    const { conversationId } = req.params;
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 30, 1), 100);

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found.");
    }

    const isParticipant = conversation.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      res.status(403);
      throw new Error("You do not have access to this conversation.");
    }

    const total = await Message.countDocuments({ conversationId });
    const skip = (page - 1) * limit;

    const newestFirst = await Message.find({ conversationId })
      .populate("sender", "fullName username avatar")
      .populate("receiver", "fullName username avatar")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Return in chronological order (oldest -> newest) for the chat window
    const messages = newestFirst.reverse();

    res.status(200).json({
      success: true,
      messages,
      pagination: {
        page,
        limit,
        total,
        hasMore: skip + messages.length < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send a text and/or image message in a conversation
 * @route   POST /api/messages
 * @access  Private
 */
export const sendMessage = async (req, res, next) => {
  try {
    const { conversationId, text = "" } = req.body;
    const trimmedText = text.trim();
    const imageUrl = req.file ? `/uploads/messages/${req.file.filename}` : "";

    if (!conversationId) {
      res.status(400);
      throw new Error("Conversation ID is required.");
    }

    if (!trimmedText && !imageUrl) {
      res.status(400);
      throw new Error("Message text or an image attachment is required.");
    }

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found.");
    }

    const senderId = req.user._id.toString();
    const isParticipant = conversation.participants.some((p) => p.toString() === senderId);
    if (!isParticipant) {
      res.status(403);
      throw new Error("You do not have access to this conversation.");
    }

    const receiverObjId = conversation.participants.find((p) => p.toString() !== senderId);
    if (!receiverObjId) {
      res.status(400);
      throw new Error("Recipient not found in conversation.");
    }

    const receiverId = receiverObjId.toString();
    const receiverOnline = isUserOnline(receiverId);

    const message = await Message.create({
      conversationId,
      sender: req.user._id,
      receiver: receiverObjId,
      text: trimmedText,
      image: imageUrl,
      status: receiverOnline ? "delivered" : "sent",
    });

    const populatedMessage = await Message.findById(message._id)
      .populate("sender", "fullName username avatar")
      .populate("receiver", "fullName username avatar");

    // Update conversation lastMessage and increment receiver unread count
    conversation.lastMessage = message._id;
    const currentUnread = conversation.unreadCounts.get(receiverId) || 0;
    conversation.unreadCounts.set(receiverId, currentUnread + 1);
    await conversation.save();

    const updatedConversation = await Conversation.findById(conversationId)
      .populate("participants", PARTICIPANT_FIELDS)
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "fullName username avatar" },
      });

    const io = req.app.get("io");
    emitToUser(io, receiverId, "message:new", {
      message: populatedMessage,
      conversation: formatConversationForUser(updatedConversation, receiverObjId),
    });
    emitToUser(io, senderId, "message:new", {
      message: populatedMessage,
      conversation: formatConversationForUser(updatedConversation, req.user._id),
    });

    res.status(201).json({
      success: true,
      message: populatedMessage,
      conversation: formatConversationForUser(updatedConversation, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a message (only permitted for the original sender)
 * @route   DELETE /api/messages/:id
 * @access  Private
 */
export const deleteMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const message = await Message.findById(id);

    if (!message) {
      res.status(404);
      throw new Error("Message not found.");
    }

    if (message.sender.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error("You can only delete your own messages.");
    }

    if (message.isDeleted) {
      return res.status(200).json({
        success: true,
        message,
      });
    }

    message.isDeleted = true;
    message.text = "";
    message.image = "";
    message.deletedAt = new Date();
    await message.save();

    const io = req.app.get("io");
    const payload = {
      messageId: message._id.toString(),
      conversationId: message.conversationId.toString(),
      isDeleted: true,
      deletedAt: message.deletedAt,
    };

    emitToUser(io, message.sender.toString(), "message:deleted", payload);
    emitToUser(io, message.receiver.toString(), "message:deleted", payload);

    res.status(200).json({
      success: true,
      message: payload,
    });
  } catch (error) {
    next(error);
  }
};
