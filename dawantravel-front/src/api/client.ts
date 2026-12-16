import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/auth';

const TOKEN_KEY = 'dawan_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || useAuthStore.getState().token;
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

const http: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

http.interceptors.request.use((cfg: InternalAxiosRequestConfig) => {
  const token = getToken();
  if (token && cfg.headers) {
    cfg.headers.Authorization = `Bearer ${token}`;
  }
  return cfg;
});

http.interceptors.response.use(
  (resp) => {
    const body = resp.data;
    // 后端统一返回 {code, message, data}
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 200) return body.data;
      // 401 token 失效
      if (body.code === 401) {
        useAuthStore.getState().logout();
      }
      const err: any = new Error(body.message || '请求失败');
      err.code = body.code;
      throw err;
    }
    return body;
  },
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    const msg = err.response?.data?.message || err.message || '网络错误';
    const e: any = new Error(msg);
    e.status = err.response?.status;
    throw e;
  },
);

export default http;
