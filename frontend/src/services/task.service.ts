import { api } from './api';
import { ApiResponse, PaginatedTasks, Task, TaskPriority, TaskStatus } from '@/types';

export interface TaskFilters {
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const taskService = {
  getAll: (filters?: TaskFilters) =>
    api.get<ApiResponse<PaginatedTasks>>('/tasks', { params: filters }),
  getById: (id: string) => api.get<ApiResponse<Task>>(`/tasks/${id}`),
  create: (data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    projectId: string;
    assigneeId?: string | null;
  }) => api.post<ApiResponse<Task>>('/tasks', data),
  update: (id: string, data: Partial<Task>) =>
    api.put<ApiResponse<Task>>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};
