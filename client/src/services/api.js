import axios from 'axios';

const resolveBaseUrl = () => {
  const configured = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL;
  if (configured) return configured.replace(/\/+$/, '');
  return import.meta.env.PROD ? 'https://ravi-properties-vk7l.vercel.app/api' : '/api';
};

export const API_BASE_URL = resolveBaseUrl();

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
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
    const status = err.response?.status;
    if (status === 401 && localStorage.getItem('rp_token')) {
      const reqUrl = err.config?.url || '';
      if (!reqUrl.includes('/auth/login') && !reqUrl.includes('/auth/google')) {
        localStorage.removeItem('rp_token');
      }
    }

    let message = err.response?.data?.message;
    if (!message) {
      if (err.code === 'ECONNABORTED') {
        message = 'Request timed out. Please try again.';
      } else if (!err.response) {
        message = 'Unable to reach the server. Please check your connection and try again.';
      } else if (status === 403) {
        message = 'You do not have permission to perform this action.';
      } else {
        message = err.message || 'Request failed';
      }
    }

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
