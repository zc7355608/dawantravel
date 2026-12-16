import http from './client';
import type {
  CityVO, CommentVO, DashboardVO, DayPlan, LoginVO, PageResult,
  PlanVO, RatingVO, SpotVO, TagVO, UserVO,
} from '@/types';

// ===== Auth =====
export const authApi = {
  login: (account: string, password: string) =>
    http.post<unknown, LoginVO>('/auth/login', { account, password }),
  register: (data: { username: string; email: string; password: string; nickname?: string }) =>
    http.post<unknown, UserVO>('/auth/register', data),
  me: () => http.get<unknown, UserVO>('/auth/me'),
  updateProfile: (data: { nickname?: string; avatar?: string; oldPassword?: string; newPassword?: string }) =>
    http.put<unknown, UserVO>('/auth/profile', data),
};

// ===== City =====
export const cityApi = {
  list: () => http.get<unknown, CityVO[]>('/cities'),
  detail: (id: number) => http.get<unknown, CityVO>(`/cities/${id}`),
  create: (data: Partial<CityVO>) => http.post<unknown, CityVO>('/cities', data),
  update: (id: number, data: Partial<CityVO>) => http.put<unknown, CityVO>(`/cities/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/cities/${id}`),
};

// ===== Tag =====
export const tagApi = {
  list: () => http.get<unknown, TagVO[]>('/spots/tags'),
};

// ===== Spot =====
export const spotApi = {
  page: (params: Record<string, any>) => http.get<unknown, PageResult<SpotVO>>('/spots', { params }),
  detail: (id: number) => http.get<unknown, SpotVO>(`/spots/${id}`),
  hot: (n = 20) => http.get<unknown, SpotVO[]>('/spots/hot', { params: { n } }),
  favorites: () => http.get<unknown, SpotVO[]>('/spots/favorites'),
  toggleFavorite: (id: number) => http.post<unknown, { favorited: boolean }>(`/spots/${id}/favorite`),
  rate: (id: number, data: { rating: number; review?: string }) =>
    http.post<unknown, RatingVO>(`/spots/${id}/rating`, data),
  ratings: (id: number) => http.get<unknown, RatingVO[]>(`/spots/${id}/ratings`),
  create: (data: any) => http.post<unknown, SpotVO>('/spots', data),
  update: (id: number, data: any) => http.put<unknown, SpotVO>(`/spots/${id}`, data),
  remove: (id: number) => http.delete<unknown, void>(`/spots/${id}`),
};

// ===== Recommend =====
export const recommendApi = {
  personal: () => http.get<unknown, SpotVO[]>('/recommend/personal'),
  similar: (spotId: number) => http.get<unknown, SpotVO[]>(`/recommend/similar/${spotId}`),
  guess: (spotId?: number) => http.get<unknown, SpotVO[]>(`/recommend/guess/${spotId ?? 0}`).catch(() => []),
  hot: () => http.get<unknown, SpotVO[]>('/recommend/hot'),
};

// ===== Plan =====
export const planApi = {
  generate: (data: { cityId: number; days: number; preference?: string }) =>
    http.post<unknown, PlanVO>('/plans/generate', data),
  list: () => http.get<unknown, PlanVO[]>('/plans'),
  detail: (id: number) => http.get<unknown, PlanVO>(`/plans/${id}`),
  remove: (id: number) => http.delete<unknown, void>(`/plans/${id}`),
};

// ===== Admin =====
export const adminApi = {
  dashboard: () => http.get<unknown, DashboardVO>('/admin/dashboard'),
  comments: () => http.get<unknown, CommentVO[]>('/admin/comments'),
  deleteComment: (id: number) => http.delete<unknown, void>(`/admin/comments/${id}`),
};
