import api from './api';

export const getProblems = async (role = 'General') => {
  const res = await api.get(`/coding/problems?role=${encodeURIComponent(role)}`);
  return res.data;
};

export const getProblemById = async (id) => {
  const res = await api.get(`/coding/problems/${id}`);
  return res.data;
};

export const submitCode = async (problemTitle, code, language) => {
  const res = await api.post('/coding/submit', { problem_title: problemTitle, code, language });
  return res.data;
};

export const getLeaderboard = async () => {
  const res = await api.get('/coding/leaderboard');
  return res.data;
};

export const getMySubmissions = async () => {
  const res = await api.get('/coding/submissions');
  return res.data;
};
