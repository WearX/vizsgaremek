import axios from 'axios';
import { API_BASE_URL, HTTP_STATUS, REQUEST_TIMEOUT } from '../config/constants';
import storageService from '../utils/storage';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: REQUEST_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = storageService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      // Handle unauthorized - clear auth and redirect to login
      if (status === HTTP_STATUS.UNAUTHORIZED) {
        storageService.clearAuth();
        window.location.href = '/login';
      }

      // Handle forbidden
      if (status === HTTP_STATUS.FORBIDDEN) {
        window.location.href = '/unauthorized';
      }
    }

    return Promise.reject(error);
  }
);

export default api;
