import api from './api';

export const analyzeSkillGap = async (targetRole) => {
  const response = await api.post('/skillgap/analyze', { target_role: targetRole });
  return response.data;
};
