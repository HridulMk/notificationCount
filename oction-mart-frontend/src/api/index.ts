// src/api/index.ts
import axios from 'axios';
import { config } from '@/config/environment';
import toast from 'react-hot-toast';

const API_BASE = config.API_BASE_URL || 'http://localhost:8000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor: attach auth token if available
api.interceptors.request.use(
  (requestConfig) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('authToken');
      if (token) {
        requestConfig.headers.Authorization = `Token ${token}`;
      }
    }
    return requestConfig;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const url = error.config?.url;

      console.error("API error:", { status, data, url });

      // Show toast notifications
      switch (status) {
        case 401:
          toast.error("Unauthorized. Please log in again.");
          if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
            localStorage.removeItem('user');
            window.location.href = '/buyer-login-app';
          }
          break;
        case 403:
          toast.error("Access forbidden.");
          break;
        case 404:
          toast.error(`Resource not found: ${url}`);
          break;
        case 500:
          toast.error("Server error. Please try again later.");
          break;
        default:
          toast.error(data?.detail || "Unexpected API error");
      }
    } else if (error.request) {
      console.error("Network error:", error.request);
      toast.error("Network error. Please check your internet connection.");
    } else {
      console.error("Unexpected error:", error.message);
      toast.error(`Error: ${error.message}`);
    }

    return Promise.reject(error);
  }
);

// Specific API calls (example)
export const getSellerItems = async () => {
  const res = await api.get('/seller/items/');
  return res.data;
};

export const getApprovedAuctioneers = async () => {
  const res = await api.get('/auctioneers/approved/');
  return res.data;
};

export const deleteSellerItem = async (id: number) => {
  const res = await api.delete(`/seller/items/${id}/`);
  return res.data;
};

export const updateSellerItem = async (id: number, data: any) => {
  const res = await api.patch(`/seller/items/${id}/`, data);
  return res.data;
};

export default api;
