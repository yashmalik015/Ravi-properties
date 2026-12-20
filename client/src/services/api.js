import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('rp_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.message || err.message || 'Request failed';
    err.userMessage = message;
    return Promise.reject(err);
  }
);

export const uploadFiles = async (files, folder = 'properties') => {
  const formData = new FormData();
  formData.append('folder', folder);
  if (files.length === 1) {
    formData.append('file', files[0]);
    const res = await api.post('/uploads/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return [res.data.data];
  }
  Array.from(files).forEach((f) => formData.append('files', f));
  const res = await api.post('/uploads/multiple', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data.data;
};
