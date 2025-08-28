import api from './api';

export const authService = {
  // Login function
  login: async (email: string, password: string, rememberMe: boolean) => {
    const response = await api.post('/auth/login', {
      email,
      password,
      rememberMe,
    });
    return response.data;
  },

  // Logout function
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    window.location.href = '/';
  },
  getToken: () => localStorage.getItem("authToken"),

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('authToken');
  },
};