import axios from 'axios';

// Use environment variable or production backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD 
    ? 'https://slotswapper-backend-597z.onrender.com/api' 
    : 'http://localhost:5000/api');

console.log('🔗 API Base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect on 401 if it's not a login/signup request
    if (error.response?.status === 401 && 
        !error.config.url.includes('/auth/login') && 
        !error.config.url.includes('/auth/signup')) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
};

// Events API
export const eventsAPI = {
  getAll: () => api.get('/events'),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  updateStatus: (id, status) => api.patch(`/events/${id}/status`, { status }),
  delete: (id) => api.delete(`/events/${id}`),
};

// Swap API
export const swapAPI = {
  getSwappableSlots: () => api.get('/swappable-slots'),
  createSwapRequest: (data) => api.post('/swap-request', data),
  getIncomingRequests: () => api.get('/swap-requests/incoming'),
  getOutgoingRequests: () => api.get('/swap-requests/outgoing'),
  respondToRequest: (requestId, accept) => api.post(`/swap-response/${requestId}`, { accept }),
};

export default api;
