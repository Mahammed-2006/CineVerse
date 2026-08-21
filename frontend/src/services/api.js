import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: (data) => api.post('/api/auth/signup', data),
  login: (data) => api.post('/api/auth/login', data),
};

export const submissionsAPI = {
  submit: (data) => api.post('/api/submissions/submit', data),
  getHistory: () => api.get('/api/submissions/history'),
  getSubmission: (id) => api.get(`/api/submissions/${id}`),
};

export const roadmapsAPI = {
  getRoadmaps: () => api.get('/api/roadmaps/'),
  getRoadmap: (id) => api.get(`/api/roadmaps/${id}`),
  updateMilestone: (id, data) => api.put(`/api/roadmaps/${id}/milestone`, data),
};

export const progressAPI = {
  getHistory: () => api.get('/api/progress/'),
};

export const challengesAPI = {
  getToday: (forceRefresh = false) => api.get('/api/challenges/today', { params: { force_refresh: forceRefresh } }),
  submit: (challengeId, submissionId) => api.post(`/api/challenges/${challengeId}/submit`, { submission_id: submissionId }),
  getStreak: () => api.get('/api/challenges/streak'),
};

export const adminAPI = {
  getUsers: (params) => api.get('/api/admin/users', { params }),
  getUserDetail: (userId) => api.get(`/api/admin/users/${userId}`),
  addNote: (userId, note) => api.post(`/api/admin/users/${userId}/note`, { note }),
  getChallenges: () => api.get('/api/admin/challenges'),
  queueChallenge: (data) => api.post('/api/admin/challenges', data),
  deleteChallenge: (id) => api.delete(`/api/admin/challenges/${id}`),
};

export const problemsAPI = {
  getProblems: (params) => api.get('/api/problems/', { params }),
  getProblemBySlug: (titleSlug) => api.get(`/api/problems/${titleSlug}`),
  getCategories: () => api.get('/api/problems/categories/list'),
  getTags: () => api.get('/api/problems/tags/list'),
  createProblem: (data) => api.post('/api/problems/', data),
  updateProblem: (problemId, data) => api.put(`/api/problems/${problemId}`, data),
  deleteProblem: (problemId) => api.delete(`/api/problems/${problemId}`),
};

export default api;
