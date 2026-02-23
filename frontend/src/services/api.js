// ============================================================
// src/services/api.js - All API calls to the backend
// ============================================================

import axios from 'axios'

// This reads the environment variable you set in Vercel or .env.local
// In production: https://your-backend.onrender.com
// In development: http://localhost:5000 (via vite proxy)
const BASE_URL = import.meta.env.VITE_API_URL || ''

// Create an axios instance with default config
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json'
  }
})

// ---- REQUEST INTERCEPTOR ----
// Automatically adds the JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ---- RESPONSE INTERCEPTOR ----
// Handles token expiry - redirects to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ---- AUTH API CALLS ----
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
}

// ---- LEAVE API CALLS ----
export const leaveAPI = {
  getAll: () => api.get('/leaves'),
  apply: (leaveData) => api.post('/leaves', leaveData),
  updateStatus: (id, data) => api.put(`/leaves/${id}/status`, data),
  cancel: (id) => api.delete(`/leaves/${id}`),
}

// ---- USER API CALLS ----
export const userAPI = {
  getAll: () => api.get('/users'),
  getMe: () => api.get('/users/me'),
  updateBalance: (id, data) => api.put(`/users/${id}/balance`, data),
}

export default api
