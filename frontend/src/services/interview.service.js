import api from './api';

export const startInterview = async (role, type, difficulty) => {
  const res = await api.post('/interview/start', { role, type, difficulty });
  return res.data;
};

export const evaluateAnswer = async (question, answer, session_id) => {
  const res = await api.post('/interview/evaluate', { question, answer, session_id });
  return res.data;
};
