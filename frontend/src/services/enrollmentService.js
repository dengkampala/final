import api from './api';

export const enrollmentService = {
  getAll: (params) => api.get('/enrollments', { params }),
  getMy: () => api.get('/enrollments/my'),
  getById: (id) => api.get(`/enrollments/${id}`),
  create: (data) => api.post('/enrollments', data),
  update: (id, data) => api.put(`/enrollments/${id}`, data),
  delete: (id) => api.delete(`/enrollments/${id}`),
};
