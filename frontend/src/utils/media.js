export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

/**
 * Resolve backend-hosted upload URLs (avatars, message attachments) safely.
 */
export const getMediaUrl = (path) => {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:")) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
};
