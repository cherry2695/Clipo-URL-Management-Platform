import api from './api';

const campaignService = {
  createCampaign: async (payload) => {
    const { data } = await api.post('/campaigns', payload);
    return data.data;
  },

  getCampaigns: async () => {
    const { data } = await api.get('/campaigns');
    return data.data;
  },

  getCampaignById: async (id) => {
    const { data } = await api.get(`/campaigns/${id}`);
    return data.data;
  },

  updateCampaign: async (id, payload) => {
    const { data } = await api.put(`/campaigns/${id}`, payload);
    return data.data;
  },

  deleteCampaign: async (id) => {
    const { data } = await api.delete(`/campaigns/${id}`);
    return data;
  },
};

export default campaignService;
