import api from './axios';

export const chatApi = {
  getSessions: () => api.get('/sessions'),
  createSession: (data) => api.post('/sessions', data),
  deleteSession: (id) => api.delete(`/sessions/${id}`),
  sendMessage: (sessionId, message) => api.post(`/sessions/${sessionId}/messages`, message),
};

export default chatApi;
