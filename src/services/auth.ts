import api from './api';

export const authService = {
  // Login function
  login: async (email: string, password: string, rememberMe: boolean) => {
    const response = await api.post('/auth/login', {
      email,
      password,
      rememberMe,
    });

    // Store user data and token after successful login
    if (response.data.success && response.data.data) {
      const { token, user } = response.data.data;
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
    }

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
