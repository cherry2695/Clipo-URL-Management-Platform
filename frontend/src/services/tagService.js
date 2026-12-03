import api from './api';

const tagService = {
  createTag: async (payload) => {
    const { data } = await api.post('/tags', payload);
    return data.data;
  },

  getTags: async () => {
    const { data } = await api.get('/tags');
    return data.data;
  },

  updateTag: async (id, payload) => {
    const { data } = await api.patch(`/tags/${id}`, payload);
    return data.data;
  },

  deleteTag: async (id) => {
    const { data } = await api.delete(`/tags/${id}`);
    return data;
  },
};

export default tagService;
