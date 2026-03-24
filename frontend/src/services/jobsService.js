import { api } from './api.js';

export const jobsService = {
  async getJobs(params) {
    const { data } = await api.get('/jobs', { params });
    return data;
  },

  async getFeaturedJobs(limit = 6) {
    const { data } = await api.get('/jobs/featured', { params: { limit } });
    return data;
  },

  async getHomeMeta() {
    const { data } = await api.get('/jobs/meta/home');
    return data;
  },

  async getRecommendedJobs(params) {
    const { data } = await api.get('/jobs/recommended', { params });
    return data;
  },

  async getJob(jobId) {
    const { data } = await api.get(`/jobs/${jobId}`);
    return data;
  },

  async createJob(payload) {
    const { data } = await api.post('/jobs', payload);
    return data;
  },

  async apply(jobId, payload) {
    const { data } = await api.post(`/jobs/${jobId}/apply`, payload);
    return data;
  },

  async save(jobId) {
    const { data } = await api.post(`/jobs/${jobId}/save`);
    return data;
  },

  async removeSaved(jobId) {
    await api.delete(`/jobs/${jobId}/save`);
  },

  async getSavedJobs() {
    const { data } = await api.get('/jobs/saved');
    return data;
  }
};
