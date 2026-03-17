import axios from 'axios';
import { logout } from './auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://mnm-bot.digiiq.ai';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      return apiClient
        .post('/identity/refresh')
        .then(() => {
          processQueue(null);
          return apiClient(originalRequest);
        })
        .catch((err) => {
          processQueue(err, null);
          logout();
          typeof window !== 'undefined' && (window.location.href = '/login');
          return Promise.reject(err);
        })
        .finally(() => {
          isRefreshing = false;
        });
    }

    return Promise.reject(error);
  }
);

export default apiClient;
