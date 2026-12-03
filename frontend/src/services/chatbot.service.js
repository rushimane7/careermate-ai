import api from './api';

export const createSession = async () => {
  const res = await api.post('/chatbot/sessions');
  return res.data;
};

export const getSessions = async () => {
  const res = await api.get('/chatbot/sessions');
  return res.data;
};

export const sendMessage = async (sessionId, message) => {
  const res = await api.post('/chatbot/message', { session_id: sessionId, message });
  return res.data;
};

export const getMessages = async (sessionId) => {
  const res = await api.get(`/chatbot/sessions/${sessionId}/messages`);
  return res.data;
};

export const deleteSession = async (sessionId) => {
  const res = await api.delete(`/chatbot/sessions/${sessionId}`);
  return res.data;
};
