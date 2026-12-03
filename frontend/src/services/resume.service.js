import api from './api';

export const uploadResume = async (file, jobDescription = '') => {
  const formData = new FormData();
  formData.append('file', file);
  if (jobDescription.trim()) formData.append('job_description', jobDescription.trim());
  const response = await api.post('/resume/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};
