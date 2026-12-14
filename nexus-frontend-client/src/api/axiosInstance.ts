import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import mockApi from './mockApi';

// V2 = aperçu frontend autonome. Le backend sera branché ultérieurement.
// Pour utiliser l'API réelle plus tard, définir VITE_FRONTEND_DEMO=false.
const FRONTEND_DEMO = import.meta.env.VITE_FRONTEND_DEMO !== 'false';
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api';

const api = axios.create({ baseURL: BASE_URL, timeout: 15000, headers: { 'Content-Type': 'application/json' } });
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((response) => response, async (error) => {
  if (error.response?.status === 401) {
    useAuthStore.getState().logout();
    window.location.href = '/';
  }
  if (error.response?.status === 403) window.location.href = '/unauthorized';
  return Promise.reject(error);
});

const apiClient = FRONTEND_DEMO ? mockApi : api;
export default apiClient;
