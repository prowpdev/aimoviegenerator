import axios, { type AxiosError } from 'axios';
import { useAuthStore } from '../stores/authStore';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export const USE_MOCK_API =
  import.meta.env.VITE_USE_MOCK_API !== 'false';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token && token !== 'dev-session-active') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ detail?: string; message?: string }>) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const serverMessage =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unable to reach the production server.';
    return Promise.reject(new Error(serverMessage));
  },
);
