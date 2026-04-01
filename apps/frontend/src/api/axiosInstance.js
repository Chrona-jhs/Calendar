import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      console.warn('인증 만료 또는 로그인 필요');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user_data');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  signup: async (email, name, password) => {
    return await axiosInstance.post('/auth/signup', { email, name, password });
  },
  
  login: async (email, password) => {
    return await axiosInstance.post('/auth/login', { email, password });
  },

  googleLogin: async (idToken) => {
    return await axiosInstance.post('/auth/google', { idToken });
  },
};


export default axiosInstance;