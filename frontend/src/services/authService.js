import api from './api';

const authService = {
  register: async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    return data.data;
  },

  login: async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    return data.data;
  },

  logout: async () => {
    await api.post('/auth/logout');
  },

  getMe: async () => {
    const { data } = await api.get('/auth/me');
    return data.data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.patch('/auth/me', payload);
    return data.data;
  },

  changePassword: async (payload) => {
    const { data } = await api.post('/auth/change-password', payload);
    return data;
  },

  deleteAccount: async (password) => {
    const { data } = await api.delete('/auth/me', { data: { password } });
    return data;
  },

  forgotPassword: async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async (payload) => {
    const { data } = await api.post('/auth/reset-password', payload);
    return data;
  },
};

export default authService;
