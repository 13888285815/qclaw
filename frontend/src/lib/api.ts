import axios from 'axios';
import { useAuthStore } from '@/store/auth';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加 token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ========== 新闻 API ==========

export const newsApi = {
  getList: (params?: { page?: number; limit?: number; category?: string; search?: string }) =>
    api.get('/news', { params }),
  
  getDetail: (id: string) =>
    api.get(`/news/${id}`),
  
  getCategories: () =>
    api.get('/news/meta/categories'),
};

// ========== 视频 API ==========

export const videoApi = {
  getTop10: () =>
    api.get('/video/top10'),
  
  getDetail: (id: string) =>
    api.get(`/video/${id}`),
  
  getHistory: (date: string) =>
    api.get('/video/history', { params: { date } }),
};

// ========== 用户 API ==========

export const userApi = {
  getProfile: () =>
    api.get('/user/profile'),
  
  updateProfile: (data: { name?: string; avatar?: string }) =>
    api.put('/user/profile', data),
  
  getSubscription: () =>
    api.get('/user/subscription'),
};

// ========== 认证 API ==========

export const authApi = {
  register: (data: { email: string; password: string; name?: string }) =>
    api.post('/auth/register', data),
  
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  
  logout: () =>
    api.post('/auth/logout'),
  
  refresh: () =>
    api.post('/auth/refresh'),
};

// ========== 支付 API ==========

export const paymentApi = {
  getPlans: () =>
    api.get('/payment/plans'),
  
  getMethods: () =>
    api.get('/payment/methods'),
  
  subscribe: (data: { plan: string; method: string }) =>
    api.post('/payment/subscribe', data),
  
  confirm: (paymentId: string) =>
    api.post(`/payment/confirm/${paymentId}`),
  
  getStatus: () =>
    api.get('/payment/status'),
};