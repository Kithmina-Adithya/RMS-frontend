import axios from "axios";

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // Add auth token to requests if available
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor (after every response)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle token expiration
    if (error.response?.status === 401) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      //window.location.href = '/signin';
    }
    return Promise.reject(error);
  }
);

// Notification API functions
export const notificationService = {
  // Get notifications for a user
  getNotifications: async (userId: number) => {
    const response = await api.get(`/notifications/${userId}`);
    return response.data;
  },

  // Mark a single notification as read
  markAsRead: async (notificationId: number) => {
    const response = await api.put(`/notifications/mark-as-read/${notificationId}`);
    return response.data;
  },

  // Mark all notifications as read for a user
  markAllAsRead: async (userId: number) => {
    const response = await api.put(`/notifications/mark-all-as-read/${userId}`);
    return response.data;
  },

  // Delete a single notification
  deleteNotification: async (notificationId: number, userId: number) => {
    const response = await api.delete(`/notifications/${notificationId}/user/${userId}`);
    return response.data;
  },

  // Delete all notifications for a user
  deleteAllNotifications: async (userId: number) => {
    const response = await api.delete(`/notifications/user/${userId}`);
    return response.data;
  },
};

export default api;
