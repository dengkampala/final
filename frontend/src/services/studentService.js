import api from './api';

export const studentService = {
  getAll: (params) => api.get('/students', { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  archive: (id) => api.delete(`/students/${id}`, { params: { action: 'archive' } }),
  deletePermanently: (id) => api.delete(`/students/${id}`, { params: { action: 'delete' } }),
  getEnrollments: (id) => api.get(`/students/${id}/enrollments`),
  getStats: () => api.get('/students/stats'),
};
