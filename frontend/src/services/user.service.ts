import { api } from './api';
import { ApiResponse, User } from '@/types';

export const userService = {
  getAll: (search?: string) =>
    api.get<ApiResponse<User[]>>('/users', { params: { search } }),
};
