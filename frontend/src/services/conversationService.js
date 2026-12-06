import api from "./api";

export const conversationService = {
  getConversations: async () => {
    const { data } = await api.get("/conversations");
    return data;
  },

  accessConversation: async (userId) => {
    const { data } = await api.post("/conversations", { userId });
    return data;
  },

  markAsRead: async (conversationId) => {
    const { data } = await api.patch(`/conversations/${conversationId}/read`);
    return data;
  },

  getSharedMedia: async (conversationId) => {
    const { data } = await api.get(`/conversations/${conversationId}/media`);
    return data;
  },
};
