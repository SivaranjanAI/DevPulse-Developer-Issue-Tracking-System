import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

export const issuesApi = {
  getAll: (params) => api.get('/issues', { params }).then(({ data }) => data.data),
  getStats: () => api.get('/issues/stats').then(({ data }) => data.data),
  getById: (id) => api.get(`/issues/${id}`).then(({ data }) => data.data),
  create: (issue) => api.post('/issues', issue).then(({ data }) => data.data),
  update: (id, issue) => api.put(`/issues/${id}`, issue).then(({ data }) => data.data),
  remove: (id) => api.delete(`/issues/${id}`).then(({ data }) => data),
};

export function getApiError(error) {
  return error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
}

