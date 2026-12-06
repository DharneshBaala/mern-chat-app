import api from "./api";

export const userService = {
  searchUsers: async (search = "") => {
    const { data } = await api.get("/users", {
      params: search ? { search } : {},
    });
    return data;
  },

  getUserById: async (userId) => {
    const { data } = await api.get(`/users/${userId}`);
    return data;
  },

  updateProfile: async (formData) => {
    const { data } = await api.put("/users/profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },
};
