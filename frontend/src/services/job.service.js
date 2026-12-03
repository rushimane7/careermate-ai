import api from './api';

export const getJobs = async (search = '') => {
  const response = await api.get(`/jobs?search=${search}`);
  return response.data;
};

export const saveJob = async (jobId) => {
  const response = await api.post(`/jobs/save/${jobId}`);
  return response.data;
};
