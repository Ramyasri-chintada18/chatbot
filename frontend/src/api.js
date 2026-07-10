const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  // Check if response is empty before parsing JSON
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  }
  return null;
};

export const api = {
  getSessions: () => request('/sessions'),
  createSession: (data) => request('/sessions', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  deleteSession: (id) => request(`/sessions/${id}`, {
    method: 'DELETE',
  }),
  sendMessage: (sessionId, message) => request(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: JSON.stringify(message),
  }),
  getConversationHistory: (sessionId) => request(`/conversations/${sessionId}`),
  clearConversation: (sessionId) => request(`/conversations/${sessionId}`, {
    method: 'DELETE',
  }),
};

export default api;
