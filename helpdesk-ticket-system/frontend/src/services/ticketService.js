// Thin wrapper around the ticket API — pages call these helpers
// instead of touching axios directly.

import api from '../api.js';

export const TicketService = {
  list: () => api.get('/tickets').then((r) => r.data),

  get: (id) => api.get(`/tickets/${id}`).then((r) => r.data),

  create: (payload) => api.post('/tickets', payload).then((r) => r.data),

  update: (id, payload) => api.put(`/tickets/${id}`, payload).then((r) => r.data),

  remove: (id) => api.delete(`/tickets/${id}`).then((r) => r.data),

  search: ({ keyword, category, status, priority } = {}) => {
    const params = {};
    if (keyword) params.keyword = keyword;
    if (category) params.category = category;
    if (status) params.status = status;
    if (priority) params.priority = priority;
    return api.get('/search', { params }).then((r) => r.data);
  },

  stats: () => api.get('/stats').then((r) => r.data),
};

export const CATEGORIES = [
  'VPN Issue',
  'Password Reset',
  'Software Installation',
  'Laptop Issue',
  'Email Access',
  'Network Connectivity',
  'Hardware Request',
];

export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];
