import api from './api';

export const reportService = {
  getDashboard: () => api.get('/reports/dashboard'),
  getStudents: () => api.get('/reports/students'),
  getDepartments: () => api.get('/reports/departments'),
  getCourses: () => api.get('/reports/courses'),
  getActivity: () => api.get('/reports/activity'),
  getStatus: () => api.get('/reports/status'),
};

export const notificationService = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/mark-all-read'),
  create: (data) => api.post('/notifications', data),
};

export const userService = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  resetPassword: (id, newPassword) => api.post(`/users/${id}/reset-password`, { newPassword }),
};

export const auditLogService = {
  getAll: (params) => api.get('/audit-logs', { params }),
  getStats: () => api.get('/audit-logs/stats'),
};
