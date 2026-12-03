import api from './api';

const analyticsService = {
  getDashboard: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get('/analytics/dashboard', { params: cleanParams });
    return data.data;
  },

  getNotifications: async () => {
    const { data } = await api.get('/analytics/notifications');
    return data.data;
  },

  getLinkAnalytics: async (id, params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get(`/analytics/links/${id}`, { params: cleanParams });
    return data.data;
  },
};

export default analyticsService;
