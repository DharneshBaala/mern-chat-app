import api from "./api";

export const messageService = {
  getMessages: async (conversationId, page = 1, limit = 30) => {
    const { data } = await api.get(`/messages/${conversationId}`, {
      params: { page, limit },
    });
    return data;
  },

  sendMessage: async (formData) => {
    const { data } = await api.post("/messages", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  deleteMessage: async (messageId) => {
    const { data } = await api.delete(`/messages/${messageId}`);
    return data;
  },
};
