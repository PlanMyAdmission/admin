import axios from "axios";
import { logout, getToken, setUser, getUser } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://mnm-bot.digiiq.ai";

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve();
  });
  failedQueue = [];
};

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;
    const token = getToken();

    if (error.response?.status === 401 && !originalRequest._retry && token) {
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
        .post("/identity/session/refresh")
        .then((res) => {
          const newToken = res.data?.data?.access_token;
          if (newToken) {
            setUser(getUser(), newToken);
          }
          processQueue(null);
          return apiClient(originalRequest);
        })
        .catch((err) => {
          processQueue(err);
          logout();
          if (typeof window !== "undefined") window.location.href = "/login";
          return Promise.reject(err);
        })
        .finally(() => {
          isRefreshing = false;
        });
    }

    if (error.response?.status === 401 && !token) {
      logout();
      if (typeof window !== "undefined") window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default apiClient;
