import { createContext, useCallback, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../hooks/useAuth";
import { API_BASE_URL } from "../utils/media";

export const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUserIds, setOnlineUserIds] = useState([]);
  const [typingByConversation, setTypingByConversation] = useState({});

  useEffect(() => {
    if (!isAuthenticated || !token) {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
      setOnlineUserIds([]);
      setTypingByConversation({});
      return;
    }

    const newSocket = io(API_BASE_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    newSocket.on("users:online", (ids) => {
      setOnlineUserIds(Array.isArray(ids) ? ids : []);
    });

    newSocket.on("typing:start", ({ conversationId, userId }) => {
      if (!conversationId || !userId) return;
      setTypingByConversation((prev) => {
        const existing = prev[conversationId] || [];
        if (existing.includes(userId)) return prev;
        return { ...prev, [conversationId]: [...existing, userId] };
      });
    });

    newSocket.on("typing:stop", ({ conversationId, userId }) => {
      if (!conversationId || !userId) return;
      setTypingByConversation((prev) => {
        const existing = prev[conversationId] || [];
        if (!existing.includes(userId)) return prev;
        return {
          ...prev,
          [conversationId]: existing.filter((id) => id !== userId),
        };
      });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
      setSocket(null);
    };
  }, [isAuthenticated, token]);

  const isUserOnline = useCallback(
    (userId) => Boolean(userId && onlineUserIds.includes(userId.toString())),
    [onlineUserIds]
  );

  const isUserTyping = useCallback(
    (conversationId, userId) => {
      if (!conversationId || !userId) return false;
      return Boolean(typingByConversation[conversationId]?.includes(userId.toString()));
    },
    [typingByConversation]
  );

  return (
    <SocketContext.Provider
      value={{
        socket,
        onlineUserIds,
        isUserOnline,
        isUserTyping,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}
