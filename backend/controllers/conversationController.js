import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { emitToUser, isUserOnline } from "../socket/socketHandler.js";

const PARTICIPANT_FIELDS = "fullName username email avatar bio isOnline lastSeen";

export const formatConversationForUser = (conversation, currentUserId) => {
  const userIdStr = currentUserId.toString();
  const obj = conversation.toObject ? conversation.toObject() : { ...conversation };

  // Normalize unreadCounts Map or plain object into single unreadCount for currentUser
  let unreadCount = 0;
  if (conversation.unreadCounts instanceof Map) {
    unreadCount = conversation.unreadCounts.get(userIdStr) || 0;
  } else if (obj.unreadCounts && typeof obj.unreadCounts === "object") {
    unreadCount = obj.unreadCounts[userIdStr] || 0;
  }

  const participants = (obj.participants || []).map((p) => ({
    ...p,
    isOnline: isUserOnline(p._id) || Boolean(p.isOnline),
  }));

  const otherUser =
    participants.find((p) => p._id.toString() !== userIdStr) || participants[0] || null;

  return {
    _id: obj._id,
    participants,
    otherUser,
    lastMessage: obj.lastMessage || null,
    unreadCount,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
};

/**
 * @desc    Get all conversations for the authenticated user
 * @route   GET /api/conversations
 * @access  Private
 */
export const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id,
    })
      .populate("participants", PARTICIPANT_FIELDS)
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "fullName username avatar" },
      })
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      conversations: conversations.map((c) => formatConversationForUser(c, req.user._id)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Access an existing 1-on-1 conversation or create a new one
 * @route   POST /api/conversations
 * @access  Private
 */
export const accessConversation = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      res.status(400);
      throw new Error("Target userId is required.");
    }

    if (userId.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error("You cannot start a conversation with yourself.");
    }

    const targetUser = await User.findById(userId).select("_id");
    if (!targetUser) {
      res.status(404);
      throw new Error("Target user not found.");
    }

    let conversation = await Conversation.findOne({
      participants: { $all: [req.user._id, userId], $size: 2 },
    })
      .populate("participants", PARTICIPANT_FIELDS)
      .populate({
        path: "lastMessage",
        populate: { path: "sender", select: "fullName username avatar" },
      });

    let created = false;
    if (!conversation) {
      const createdDoc = await Conversation.create({
        participants: [req.user._id, userId],
        unreadCounts: {
          [req.user._id.toString()]: 0,
          [userId.toString()]: 0,
        },
      });
      conversation = await Conversation.findById(createdDoc._id).populate(
        "participants",
        PARTICIPANT_FIELDS
      );
      created = true;
    }

    res.status(created ? 201 : 200).json({
      success: true,
      conversation: formatConversationForUser(conversation, req.user._id),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark all messages in a conversation as read for the current user
 * @route   PATCH /api/conversations/:id/read
 * @access  Private
 */
export const markConversationAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id.toString();

    const conversation = await Conversation.findById(id);
    if (!conversation) {
      res.status(404);
      throw new Error("Conversation not found.");
    }

    const isParticipant = conversation.participants.some((p) => p.toString() === userId);
    if (!isParticipant) {
      res.status(403);
      throw new Error("You do not have access to this conversation.");
    }

    const now = new Date();
    const updateRes = await Message.updateMany(
      {
        conversationId: id,
        receiver: req.user._id,
        status: { $ne: "read" },
      },
      { $set: { status: "read", readAt: now } }
    );

    conversation.unreadCounts.set(userId, 0);
    await conversation.save();

    const io = req.app.get("io");
    const otherParticipant = conversation.participants.find((p) => p.toString() !== userId);

    if (updateRes.modifiedCount > 0 && otherParticipant) {
      emitToUser(io, otherParticipant.toString(), "messages:read", {
        conversationId: id,
        readerId: userId,
        readAt: now,
      });
    }

    emitToUser(io, userId, "conversation:unread_reset", { conversationId: id });

    res.status(200).json({
      success: true,
      markedCount: updateRes.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get shared image media in a conversation
 * @route   GET /api/conversations/:id/media
 * @access  Private
 */
export const getSharedMedia = async (req, res, next) => {
  try {
    const { id } = req.params;
    const conversation = await Conversation.findById(id);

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

    const media = await Message.find({
      conversationId: id,
      isDeleted: false,
      image: { $ne: "" },
    })
      .select("_id image sender createdAt")
      .populate("sender", "fullName username avatar")
      .sort({ createdAt: -1 })
      .limit(50);

    res.status(200).json({
      success: true,
      media,
    });
  } catch (error) {
    next(error);
  }
};
