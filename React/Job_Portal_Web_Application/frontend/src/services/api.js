import axios from 'axios';

export const API_BASE_URL = 'http://127.0.0.1:5000/api';
export const UPLOADS_BASE_URL = 'http://127.0.0.1:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests if present
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('jobsphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for token expiry handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAuthRoute = error.config.url.includes('/auth/login') || error.config.url.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('jobsphere_token');
        localStorage.removeItem('jobsphere_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

// Jobs Endpoints (Public + Authenticated additions)
export const jobService = {
  getJobs: (params) => api.get('/jobs', { params }),
  getJobDetails: (id) => api.get(`/jobs/${id}`),
  getFeaturedJobs: (limit = 6) => api.get('/jobs/featured', { params: { limit } }),
  getCategories: () => api.get('/jobs/categories'),
  getTopCompanies: () => api.get('/jobs/top-companies'),
  getPlatformStats: () => api.get('/jobs/platform-stats'),
};

// Job Seeker Endpoints
export const seekerService = {
  getProfile: () => api.get('/seeker/profile'),
  updateProfile: (data) => api.put('/seeker/profile', data),
  uploadResume: (formData) => api.post('/seeker/resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  applyJob: (data) => api.post('/seeker/apply', data),
  getApplications: () => api.get('/seeker/applications'),
  withdrawApplication: (id) => api.post(`/seeker/applications/${id}/withdraw`),
  getSavedJobs: () => api.get('/seeker/saved-jobs'),
  saveJob: (jobId) => api.post(`/seeker/saved-jobs/${jobId}`),
  unsaveJob: (jobId) => api.delete(`/seeker/saved-jobs/${jobId}`),
  getDashboardStats: () => api.get('/seeker/dashboard-stats'),
};

// Employer Endpoints
export const employerService = {
  getProfile: () => api.get('/employer/profile'),
  updateProfile: (data) => api.put('/employer/profile', data),
  uploadLogo: (formData) => api.post('/employer/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  createJob: (jobData) => api.post('/employer/jobs', jobData),
  getJobs: () => api.get('/employer/jobs'),
  getJob: (id) => api.get(`/employer/jobs/${id}`),
  updateJob: (id, jobData) => api.put(`/employer/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/employer/jobs/${id}`),
  toggleJobStatus: (id, status) => api.patch(`/employer/jobs/${id}/status`, { status }),
  getApplicants: (jobId = null, status = null) =>
    api.get('/employer/applicants', { params: { job_id: jobId, status } }),
  updateApplicationStatus: (appId, status, employerNotes = null) =>
    api.patch(`/employer/applications/${appId}/status`, { status, employer_notes: employerNotes }),
  getDashboardStats: () => api.get('/employer/dashboard-stats'),
};

// Admin Endpoints
export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId, isActive = null) =>
    api.patch(`/admin/users/${userId}/status`, { is_active: isActive }),
  deleteUser: (userId) => api.delete(`/admin/users/${userId}`),
  getAllJobs: (params) => api.get('/admin/jobs', { params }),
  updateJobApproval: (jobId, isApproved) =>
    api.patch(`/admin/jobs/${jobId}/approval`, { is_approved: isApproved }),
  toggleJobFeatured: (jobId, isFeatured = null) =>
    api.patch(`/admin/jobs/${jobId}/featured`, { is_featured: isFeatured }),
  deleteJob: (jobId) => api.delete(`/admin/jobs/${jobId}`),
  getAllApplications: (params) => api.get('/admin/applications', { params }),
};

// Notification Endpoints
export const notificationService = {
  getNotifications: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.post('/notifications/read-all'),
};

export default api;
