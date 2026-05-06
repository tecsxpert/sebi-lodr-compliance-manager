import apiClient from './api';

const authService = {
  login: async (email, password) => {
    const response = await apiClient.post('/api/auth/login', { email, password });
    const { token, role, email: userEmail, fullName } = response.data;
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('role', role);
      localStorage.setItem('user', JSON.stringify({ username: fullName || userEmail, email: userEmail, role }));
    }
    return { token, role, username: fullName || userEmail };
  },

  register: async (name, email, password, role) => {
    return await apiClient.post('/api/auth/register', { name, email, password, role });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    if (userStr) return JSON.parse(userStr);
    return null;
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    return !!token;
  }
};

export default authService;
