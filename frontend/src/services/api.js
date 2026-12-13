import axios from 'axios';

const configuredApiBaseUrl = import.meta.env.VITE_API_URL?.trim();

if (import.meta.env.MODE === 'mobile' && !configuredApiBaseUrl) {
  throw new Error('Set VITE_API_URL in frontend/.env.mobile before building the mobile app.');
}

const apiBaseUrl = configuredApiBaseUrl || '/api';
const backendOrigin = configuredApiBaseUrl ? new URL(configuredApiBaseUrl).origin : '';

export const assetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const normalizedPath = `/${String(path).replace(/^\/+/, '')}`;
  return backendOrigin ? `${backendOrigin}${normalizedPath}` : normalizedPath;
};

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/signup' && window.location.pathname !== '/') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
