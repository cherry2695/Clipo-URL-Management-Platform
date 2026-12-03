import api from './api';

const qrService = {
  createQrCode: async (payload) => {
    const { data } = await api.post('/qr-codes', payload);
    return data.data;
  },

  getQrCodes: async () => {
    const { data } = await api.get('/qr-codes');
    return data.data;
  },

  downloadQrCode: async (id, shortCode) => {
    const response = await api.get(`/qr-codes/${id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'image/png' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.setAttribute('download', `clipo-qr-${shortCode || id}.png`);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  },

  deleteQrCode: async (id) => {
    const { data } = await api.delete(`/qr-codes/${id}`);
    return data;
  },
};

export default qrService;
