import axios from "axios";
import { getAccessToken } from "@/context/AuthContext";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (() => {
    if (typeof window !== 'undefined') {
      throw new Error('VITE_API_URL environment variable is required. Please set it in your .env.local file.');
    }
    return 'http://localhost:5000/api';
  })(),
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;