import api from './axios';

export const conversationApi = {
  getConversationHistory: (sessionId) => api.get(`/conversations/${sessionId}`),
  clearConversation: (sessionId) => api.delete(`/conversations/${sessionId}`),
};

export default conversationApi;
