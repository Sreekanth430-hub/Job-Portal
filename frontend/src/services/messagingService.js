import { api } from './api.js';

export const messagingService = {
  async getConversations() {
    const { data } = await api.get('/conversations');
    return data;
  },

  async searchJobSeekers({ query, limit = 10 }) {
    const { data } = await api.get('/conversations/search', {
      params: {
        query,
        limit
      }
    });

    return data;
  },

  async createConversation(otherUserId) {
    const { data } = await api.post('/conversations', { otherUserId });
    return data;
  },

  async getMessages(conversationId, limit = 300) {
    const { data } = await api.get(`/messages/${conversationId}`, {
      params: { limit }
    });
    return data;
  },

  async sendMessage(conversationId, message) {
    const { data } = await api.post('/messages', {
      conversation_id: conversationId,
      message
    });
    return data;
  },

  async markRead(conversationId) {
    const { data } = await api.patch(`/messages/${conversationId}/read`);
    return data;
  }
};
