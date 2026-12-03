import api from './api';

const linkService = {
  createLink: async (payload) => {
    const { data } = await api.post('/links', payload);
    return data.data;
  },

  getLinks: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    );
    const { data } = await api.get('/links', { params: cleanParams });
    return data.data;
  },

  getLinkById: async (id) => {
    const { data } = await api.get(`/links/${id}`);
    return data.data;
  },

  updateLink: async (id, payload) => {
    const { data } = await api.put(`/links/${id}`, payload);
    return data.data;
  },

  updateStatus: async (id, status) => {
    const { data } = await api.patch(`/links/${id}/status`, { status });
    return data.data;
  },

  deleteLink: async (id) => {
    const { data } = await api.delete(`/links/${id}`);
    return data;
  },
};

export default linkService;
