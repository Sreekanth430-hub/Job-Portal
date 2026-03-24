import { api } from './api.js';

export const dashboardService = {
  async getDashboard() {
    const { data } = await api.get('/dashboard');
    return data;
  },

  async getRecruiterJobs() {
    const { data } = await api.get('/recruiter/jobs');
    return data;
  }
};
