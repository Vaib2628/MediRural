import axios from 'axios';

// Get API base URL from environment variables or fallback to production server
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'https://medirural.onrender.com').replace(/\/$/, '');

// Create pre-configured Axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token interceptor to automatically attach JWT token from localStorage
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Endpoints configuration for clean references across app
export const ENDPOINTS = {
  // Auth
  LOGIN: '/api/users/login',
  REGISTER: '/api/users/register',
  PROFILE: '/api/users/profile',
  LOGOUT: '/api/users/logout',
  GOOGLE_AUTH: '/api/users/google-auth',
  COMPLETE_GOOGLE_PROFILE: '/api/users/complete-google-profile',
  
  // Medicines & Orders
  MEDICINES: '/api/medicines',
  ORDERS: '/api/orders',
};

export default apiClient;
