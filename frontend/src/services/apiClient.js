import axios from 'axios';

// Base API client. If you deploy, replace URL or make it dynamic via env.
const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:5000/api',
  timeout: 15000,
});

// Optional: attach token later
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) config.headers.Authorization = `Bearer ${token}`;
//   return config;
// });

// Simple per-browser visitor id for like uniqueness
function getVisitorId() {
  const key = 'edulink_visitor_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = 'v_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    localStorage.setItem(key, id);
  }
  return id;
}

api.interceptors.request.use(cfg => {
  cfg.headers['x-visitor-id'] = getVisitorId();
  return cfg;
});

export default api;
