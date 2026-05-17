import { api } from './api';
import { ApiResponse, User } from '@/types';

export const authService = {
  signup: (data: { email: string; password: string; name: string; role?: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', data),
  getMe: () => api.get<ApiResponse<User>>('/auth/me'),
};
