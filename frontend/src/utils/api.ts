/**
 * ============================================================================
 * Source File: frontend/src/utils/api.ts
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Axios HTTP client configured with JWT authorization interceptors.
 * ============================================================================
 */

import axios from 'axios';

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

export default api;
