import axios from 'axios';

// Vercel (Production) par ye Render ka URL use karega, Local par localhost
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
API.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    
    // ✅ IMPORTANT: Login/Register APIs par 401 error ignore karo
    const isAuthRequest = url.includes('/auth/login') || url.includes('/auth/register');
    
    if (status === 401 && !isAuthRequest) {
      // Only redirect if NOT an auth request
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default API;