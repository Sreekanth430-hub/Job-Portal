import { api } from './api.js';

export const resumeService = {
  async uploadResume(file) {
    const formData = new FormData();
    formData.append('resume', file);

    const { data } = await api.post('/upload-resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    return data;
  },

  async getRecommendedJobs({ userId, limit = 8 } = {}) {
    const endpoint = userId ? `/recommended-jobs/${userId}` : '/recommended-jobs';
    const { data } = await api.get(endpoint, {
      params: { limit }
    });

    return data;
  },

  async generateResume(payload) {
    const { data } = await api.post('/generate-resume', payload);
    return data;
  }
};
