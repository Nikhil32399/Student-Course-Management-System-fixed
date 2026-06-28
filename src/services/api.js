import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

API.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user && user.token) {
      config.headers['Authorization'] = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const login = (username, password) => API.post('/api/auth/login', { username, password });
export const forgotPassword = (email) => API.post(`/api/auth/forgot-password?email=${email}`);
export const changePassword = (oldPassword, newPassword) => API.post('/api/auth/change-password', { oldPassword, newPassword });

export default API;
