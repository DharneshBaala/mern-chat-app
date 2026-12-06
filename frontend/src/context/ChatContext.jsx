import { createContext, useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { useToast } from "../hooks/useToast";
import { conversationService } from "../services/conversationService";
import { messageService } from "../services/messageService";
import { extractErrorMessage } from "../services/api";

export const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const { socket } = useSocket();
  const { toast } = useToast();

  const [conversations, setConversations] = useState([]);
  const [loadingConversations, setLoadingConversations] = useState(false);

  const [activeConversation, setActiveConversation] = useState(null);
  const activeConvRef = useRef(null);
  useEffect(() => {
    activeConvRef.current = activeConversation;
  }, [activeConversation]);

  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, hasMore: false, total: 0 });

  const [sharedMedia, setSharedMedia] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  const [sendingMessage, setSendingMessage] = useState(false);
  const [showProfilePanel, setShowProfilePanel] = useState(true);

  const fetchConversations = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoadingConversations(true);
    try {
      const res = await conversationService.getConversations();
      setConversations(res.conversations || []);
    } catch (error) {
      toast.error(extractErrorMessage(error, "Failed to load conversations."));
    } finally {
      setLoadingConversations(false);
    }
  }, [isAuthenticated, toast]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchConversations();
    } else {
      setConversations([]);
      setActiveConversation(null);
      setMessages([]);
      setSharedMedia([]);
    }
  }, [isAuthenticated, fetchConversations]);

  const fetchSharedMedia = useCallback(async (conversationId) => {
    if (!conversationId) return;
    setLoadingMedia(true);
    try {
      const res = await conversationService.getSharedMedia(conversationId);
      setSharedMedia(res.media || []);
    } catch {
      setSharedMedia([]);
    } finally {
      setLoadingMedia(false);
    }
  }, []);

  const markConversationRead = useCallback(
    async (conversationId) => {
      if (!conversationId) return;
      setConversations((prev) =>
        prev.map((c) => (c._id === conversationId ? { ...c, unreadCount: 0 } : c))
      );
      try {
        await conversationService.markAsRead(conversationId);
      } catch {
        // Non-fatal
      }
    },
    []
  );

  const selectConversation = useCallback(
    async (conversation) => {
      if (!conversation) {
        setActiveConversation(null);
        setMessages([]);
        setSharedMedia([]);
        return;
      }

      setActiveConversation(conversation);
      setLoadingMessages(true);
      setMessages([]);
      setPagination({ page: 1, hasMore: false, total: 0 });

      try {
        const res = await messageService.getMessages(conversation._id, 1, 30);
        setMessages(res.messages || []);
        setPagination(res.pagination || { page: 1, hasMore: false, total: 0 });
      } catch (error) {
        toast.error(extractErrorMessage(error, "Failed to load message history."));
      } finally {
        setLoadingMessages(false);
      }

      fetchSharedMedia(conversation._id);
      if (conversation.unreadCount > 0) {
        markConversationRead(conversation._id);
      } else if (socket) {
        socket.emit("conversation:read", { conversationId: conversation._id });
      }
    },
    [fetchSharedMedia, markConversationRead, socket, toast]
  );

  const startConversationWithUser = useCallback(
    async (targetUserId) => {
      try {
        const res = await conversationService.accessConversation(targetUserId);
        const conv = res.conversation;
        setConversations((prev) => {
          const exists = prev.some((c) => c._id === conv._id);
          return exists ? prev : [conv, ...prev];
        });
        await selectConversation(conv);
        return conv;
      } catch (error) {
        toast.error(extractErrorMessage(error, "Could not start conversation."));
        return null;
      }
    },
    [selectConversation, toast]
  );

  const loadOlderMessages = useCallback(async () => {
    const conv = activeConvRef.current;
    if (!conv || loadingMore || !pagination.hasMore) return;

    const nextPage = (pagination.page || 1) + 1;
    setLoadingMore(true);
    try {
      const res = await messageService.getMessages(conv._id, nextPage, 30);
      const older = res.messages || [];
      setMessages((prev) => {
        const existingIds = new Set(prev.map((m) => m._id));
        const uniqueOlder = older.filter((m) => !existingIds.has(m._id));
        return [...uniqueOlder, ...prev];
      });
      setPagination(res.pagination || { page: nextPage, hasMore: false, total: 0 });
    } catch (error) {
      toast.error(extractErrorMessage(error, "Failed to load older messages."));
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, pagination, toast]);

  const sendMessage = useCallback(
    async ({ text = "", imageFile = null }) => {
      const conv = activeConvRef.current;
      if (!conv) return null;

      const formData = new FormData();
      formData.append("conversationId", conv._id);
      if (text.trim()) formData.append("text", text.trim());
      if (imageFile) formData.append("image", imageFile);

      setSendingMessage(true);
      try {
        const res = await messageService.sendMessage(formData);
        const newMsg = res.message;

        setMessages((prev) => {
          if (prev.some((m) => m._id === newMsg._id)) return prev;
          return [...prev, newMsg];
        });

        if (newMsg.image) {
          setSharedMedia((prev) => [
            {
              _id: newMsg._id,
              image: newMsg.image,
              sender: newMsg.sender,
              createdAt: newMsg.createdAt,
            },
            ...prev.filter((m) => m._id !== newMsg._id),
          ]);
        }

        if (res.conversation) {
          setConversations((prev) => {
            const filtered = prev.filter((c) => c._id !== res.conversation._id);
            return [res.conversation, ...filtered];
          });
        }
        return newMsg;
      } catch (error) {
        toast.error(extractErrorMessage(error, "Failed to send message."));
        return null;
      } finally {
        setSendingMessage(false);
      }
    },
    [toast]
  );

  const deleteMessage = useCallback(
    async (messageId) => {
      try {
        await messageService.deleteMessage(messageId);
        setMessages((prev) =>
          prev.map((m) =>
            m._id === messageId ? { ...m, isDeleted: true, text: "", image: "" } : m
          )
        );
        setSharedMedia((prev) => prev.filter((item) => item._id !== messageId));
        setConversations((prev) =>
          prev.map((c) =>
            c.lastMessage?._id === messageId
              ? { ...c, lastMessage: { ...c.lastMessage, isDeleted: true, text: "", image: "" } }
              : c
          )
        );
        toast.success("Message deleted.");
      } catch (error) {
        toast.error(extractErrorMessage(error, "Failed to delete message."));
      }
    },
    [toast]
  );

  // Real-time Socket.IO event listeners
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = ({ message, conversation }) => {
      if (!message) return;
      const active = activeConvRef.current;
      const isActive = active && active._id === message.conversationId;
      const senderId = message.sender?._id || message.sender;
      const isFromOther = senderId !== user._id;

      if (isActive) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });

        if (message.image) {
          setSharedMedia((prev) => [
            {
              _id: message._id,
              image: message.image,
              sender: message.sender,
              createdAt: message.createdAt,
            },
            ...prev.filter((m) => m._id !== message._id),
          ]);
        }

        if (isFromOther) {
          socket.emit("conversation:read", { conversationId: message.conversationId });
        }
      } else if (isFromOther) {
        const senderName = message.sender?.fullName || "New message";
        const preview = message.image ? "Sent an image" : message.text;
        toast.info(`${senderName}: ${preview?.slice(0, 45) || ""}`);
      }

      if (conversation) {
        const normalizedConv = isActive ? { ...conversation, unreadCount: 0 } : conversation;
        setConversations((prev) => {
          const filtered = prev.filter((c) => c._id !== normalizedConv._id);
          return [normalizedConv, ...filtered];
        });
      }
    };

    const handleMessagesDelivered = ({ conversationId }) => {
      if (activeConvRef.current?._id === conversationId) {
        setMessages((prev) =>
          prev.map((m) => {
            const senderId = m.sender?._id || m.sender;
            if (senderId === user._id && m.status === "sent") {
              return { ...m, status: "delivered" };
            }
            return m;
          })
        );
      }
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conversationId && c.lastMessage?.status === "sent"
            ? { ...c, lastMessage: { ...c.lastMessage, status: "delivered" } }
            : c
        )
      );
    };

    const handleMessagesRead = ({ conversationId, readAt }) => {
      if (activeConvRef.current?._id === conversationId) {
        setMessages((prev) =>
          prev.map((m) => {
            const senderId = m.sender?._id || m.sender;
            if (senderId === user._id && m.status !== "read") {
              return { ...m, status: "read", readAt };
            }
            return m;
          })
        );
      }
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conversationId && c.lastMessage
            ? { ...c, lastMessage: { ...c.lastMessage, status: "read" } }
            : c
        )
      );
    };

    const handleMessageDeleted = ({ messageId, conversationId }) => {
      if (activeConvRef.current?._id === conversationId) {
        setMessages((prev) =>
          prev.map((m) =>
            m._id === messageId ? { ...m, isDeleted: true, text: "", image: "" } : m
          )
        );
        setSharedMedia((prev) => prev.filter((item) => item._id !== messageId));
      }
      setConversations((prev) =>
        prev.map((c) =>
          c._id === conversationId && c.lastMessage?._id === messageId
            ? { ...c, lastMessage: { ...c.lastMessage, isDeleted: true, text: "", image: "" } }
            : c
        )
      );
    };

    const handleUnreadReset = ({ conversationId }) => {
      setConversations((prev) =>
        prev.map((c) => (c._id === conversationId ? { ...c, unreadCount: 0 } : c))
      );
    };

    const handleUserStatus = ({ userId, isOnline, lastSeen }) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.otherUser?._id !== userId) return c;
          return {
            ...c,
            otherUser: { ...c.otherUser, isOnline, lastSeen },
          };
        })
      );
      setActiveConversation((prev) => {
        if (!prev || prev.otherUser?._id !== userId) return prev;
        return {
          ...prev,
          otherUser: { ...prev.otherUser, isOnline, lastSeen },
        };
      });
    };

    socket.on("message:new", handleNewMessage);
    socket.on("messages:delivered", handleMessagesDelivered);
    socket.on("messages:read", handleMessagesRead);
    socket.on("message:deleted", handleMessageDeleted);
    socket.on("conversation:unread_reset", handleUnreadReset);
    socket.on("user:status", handleUserStatus);

    return () => {
      socket.off("message:new", handleNewMessage);
      socket.off("messages:delivered", handleMessagesDelivered);
      socket.off("messages:read", handleMessagesRead);
      socket.off("message:deleted", handleMessageDeleted);
      socket.off("conversation:unread_reset", handleUnreadReset);
      socket.off("user:status", handleUserStatus);
    };
  }, [socket, user, toast]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        loadingConversations,
        activeConversation,
        setActiveConversation,
        messages,
        loadingMessages,
        loadingMore,
        hasMoreMessages: pagination.hasMore,
        sharedMedia,
        loadingMedia,
        sendingMessage,
        showProfilePanel,
        setShowProfilePanel,
        fetchConversations,
        selectConversation,
        startConversationWithUser,
        loadOlderMessages,
        sendMessage,
        deleteMessage,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}
