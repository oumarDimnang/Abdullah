import axios from "axios";
import { API_URL } from "@/lib/constants";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      // Only redirect if on a protected page
      if (
        window.location.pathname.startsWith("/admin") ||
        window.location.pathname.startsWith("/moderator")
      ) {
        window.location.href = "/staff/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
