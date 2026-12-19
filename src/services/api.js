import axios from 'axios';

const API_URL = import.meta.env?.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

const isPublicAuth = (url) =>
  /^\/auth\/((admin\/|officer\/)?login|signup|refresh-token|forgot-password|verify-otp|reset-password)(\?|$)/.test(url);

api.interceptors.request.use(
  (config) => {
    if (isPublicAuth(config.url)) return config;
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && originalRequest && !isPublicAuth(originalRequest.url) && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/auth/refresh-token`, {
            refreshToken
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
  adminLogin: (data) => api.post('/auth/admin/login', data),
  adminSignup: (data, key) => api.post('/auth/admin/signup', data, key ? { headers: { 'X-Admin-Signup-Key': key } } : {}),
  officerLogin: (data) => api.post('/auth/officer/login', data),
  officerSignup: ({ empId, email, ...data }, key) => api.post('/auth/officer/signup',
    { ...data, id: empId, emailId: email },
    key ? { headers: { 'X-Officer-Signup-Key': key } } : {}),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
  forgotPassword: (email, role) => api.post(`/auth/forgot-password?role=${role}`, { email }),
  verifyOtp: (email, otp, role) => api.post(`/auth/verify-otp?role=${role}`, { email, otp }),
  resetPassword: (data, role) => api.post(`/auth/reset-password?role=${role}`, data)
};

// User API
export const userAPI = {
  submitJob: (data) => api.post('/user/jobs', data),
  getJobs: () => api.get('/user/jobs'),
  getJob: (jobId) => api.get(`/user/jobs/${jobId}`)
};

// Officer API
export const officerAPI = {
  getJobs: () => api.get('/officer/jobs'),
  getJob: (jobId) => api.get(`/officer/jobs/${jobId}`),
  updateJob: (jobId, data) => api.put(`/officer/jobs/${jobId}`, data)
};

// Admin API
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllJobs: () => api.get('/admin/jobs'),
  getJob: (jobId) => api.get(`/admin/jobs/${jobId}`),
  createJob: (data) => api.post('/admin/jobs', data),
  updateJob: (jobId, data) => api.put(`/admin/jobs/${jobId}`, data),
  deleteJob: (jobId) => api.delete(`/admin/jobs/${jobId}`),
  getUsers: () => api.get('/admin/users'),
  updateUser: (empId, data) => api.put(`/admin/users/${empId}`, data),
  deleteUser: (empId) => api.delete(`/admin/users/${empId}`),
  getOfficers: () => api.get('/admin/officers'),
  createOfficer: (data) => api.post('/admin/officers', data),
  updateOfficer: (id, data) => api.put(`/admin/officers/${id}`, data),
  deleteOfficer: (id) => api.delete(`/admin/officers/${id}`)
};

export default api;
