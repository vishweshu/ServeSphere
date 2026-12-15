/**
 * ============================================================================
 * Source File: frontend/src/utils/api.ts
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Axios HTTP client configured with JWT authorization interceptors.
 * ============================================================================
 */

import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const getBaseURL = () => {
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // Relative '/api' automatically proxies via Vite to backend (works on localhost, LAN, and public tunnels)
  return '/api';
};

const api = axios.create({
  baseURL: getBaseURL(),
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.error;
    const url = error.config?.url || '';
    const isAuthEndpoint = url.includes('/auth/login') || url.includes('/auth/register');

    if (!isAuthEndpoint && (status === 401 || (status === 403 && message === 'Invalid or expired token'))) {
      useAuthStore.getState().logout();
      if (!['/login', '/admin/login', '/register'].includes(window.location.pathname)) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
