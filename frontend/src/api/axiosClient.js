import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response && error.response.status === 401) {
      const isAdminPath = window.location.pathname.startsWith('/admin');
      const targetLogin = isAdminPath ? '/admin/login' : '/login';
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('userType');
      if (window.location.pathname !== targetLogin) {
        window.location.href = targetLogin;
      }
    }
    return Promise.reject(error.response?.data || error);
  }
);

export default axiosClient;
