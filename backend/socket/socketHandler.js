import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";

// Map<userId, Set<socketId>> to support multiple open tabs per user
const userSockets = new Map();

export const isUserOnline = (userId) => {
  const key = userId?.toString();
  return Boolean(key && userSockets.has(key) && userSockets.get(key).size > 0);
};

export const getOnlineUserIds = () => Array.from(userSockets.keys());

export const emitToUser = (io, userId, event, payload) => {
  if (!io || !userId) return;
  io.to(`user:${userId.toString()}`).emit(event, payload);
};

/**
 * Initialize Socket.IO authentication and real-time event listeners.
 */
export const initializeSocket = (io) => {
  // Authenticate Socket.IO handshake via JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers?.authorization?.startsWith("Bearer ")
          ? socket.handshake.headers.authorization.split(" ")[1]
          : null);

      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("_id fullName username");
      if (!user) {
        return next(new Error("User account not found"));
      }

      socket.userId = user._id.toString();
      next();
    } catch (error) {
      next(new Error("Invalid or expired authentication token"));
    }
  });

  io.on("connection", async (socket) => {
    const userId = socket.userId;
    socket.join(`user:${userId}`);

    const wasOnline = isUserOnline(userId);
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId).add(socket.id);

    // Send current online user list to newly connected socket
    socket.emit("users:online", getOnlineUserIds());

    if (!wasOnline) {
      const now = new Date();
      await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: now });

      // Mark any pending 'sent' messages to this user as 'delivered'
      const pendingMessages = await Message.find({
        receiver: userId,
        status: "sent",
      }).select("_id conversationId sender");

      if (pendingMessages.length > 0) {
        await Message.updateMany(
          { _id: { $in: pendingMessages.map((m) => m._id) } },
          { $set: { status: "delivered" } }
        );

        // Notify each sender per conversation
        const byConversation = new Map();
        for (const msg of pendingMessages) {
          const key = `${msg.conversationId.toString()}:${msg.sender.toString()}`;
          if (!byConversation.has(key)) {
            byConversation.set(key, {
              conversationId: msg.conversationId.toString(),
              senderId: msg.sender.toString(),
            });
          }
        }
        for (const item of byConversation.values()) {
          emitToUser(io, item.senderId, "messages:delivered", {
            conversationId: item.conversationId,
            receiverId: userId,
          });
        }
      }

      io.emit("users:online", getOnlineUserIds());
      io.emit("user:status", { userId, isOnline: true, lastSeen: now });
    }

    // Typing indicators
    socket.on("typing:start", ({ conversationId, receiverId }) => {
      if (!conversationId || !receiverId) return;
      emitToUser(io, receiverId, "typing:start", {
        conversationId,
        userId,
      });
    });

    socket.on("typing:stop", ({ conversationId, receiverId }) => {
      if (!conversationId || !receiverId) return;
      emitToUser(io, receiverId, "typing:stop", {
        conversationId,
        userId,
      });
    });

    // Real-time read receipt trigger
    socket.on("conversation:read", async ({ conversationId }) => {
      try {
        if (!conversationId) return;
        const conversation = await Conversation.findById(conversationId);
        if (
          !conversation ||
          !conversation.participants.some((p) => p.toString() === userId)
        ) {
          return;
        }

        const now = new Date();
        const updateRes = await Message.updateMany(
          {
            conversationId,
            receiver: userId,
            status: { $ne: "read" },
          },
          { $set: { status: "read", readAt: now } }
        );

        conversation.unreadCounts.set(userId, 0);
        await conversation.save();

        const otherParticipant = conversation.participants.find(
          (p) => p.toString() !== userId
        );

        if (updateRes.modifiedCount > 0 && otherParticipant) {
          emitToUser(io, otherParticipant.toString(), "messages:read", {
            conversationId,
            readerId: userId,
            readAt: now,
          });
        }

        emitToUser(io, userId, "conversation:unread_reset", {
          conversationId,
        });
      } catch (error) {
        console.error("Socket conversation:read error:", error.message);
      }
    });

    socket.on("disconnect", async () => {
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
          const now = new Date();
          await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: now,
          });
          io.emit("users:online", getOnlineUserIds());
          io.emit("user:status", { userId, isOnline: false, lastSeen: now });
        }
      }
    });
  });
};
