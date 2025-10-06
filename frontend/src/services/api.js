// Supervisor-specific reports
export const getReportsBySupervisor = (supervisor_id) =>
  api.get(`/reports/supervisor?supervisor_id=${supervisor_id}`);
export const createSupervisorReport = (data) =>
  api.post('/reports/supervisor', data);
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Do not redirect here; let ProtectedRoute handle unauthorized access
    return Promise.reject(
      error.response?.data?.message || error.message || 'An error occurred'
    );
  }
);

// Auth
export const login = (username, password) =>
  api.post('/auth/login', { username, password });
export const logout = () => api.post('/auth/logout');
export const checkSession = () => api.get('/auth/session');

// Users
export const getAllUsers = () => api.get('/users/all');
export const getCleanersBySupervisor = (supervisor_id) =>
  api.get(`/users/cleaners?supervisor_id=${supervisor_id}`);
export const createUser = (userData) => api.post('/users', userData);
export const updateUser = (id, userData) => api.put(`/users/${id}`, userData);
export const deleteUser = (id, role) => api.delete(`/users/${id}?role=${role}`);

// Reports
export const getAllReports = () => api.get('/reports/all');
export const createReport = (formData) =>
  api.post('/reports', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const getReport = (id) => api.get(`/reports/${id}`);
export const updateReportStatus = (id, status) =>
  api.put(`/reports/${id}/status`, { status });

export default api;
