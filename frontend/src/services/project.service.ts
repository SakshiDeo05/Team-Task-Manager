import { api } from './api';
import { ApiResponse, Project, ProjectMember } from '@/types';

export const projectService = {
  getAll: () => api.get<ApiResponse<Project[]>>('/projects'),
  getById: (id: string) => api.get<ApiResponse<Project>>(`/projects/${id}`),
  create: (data: { name: string; description?: string; memberIds?: string[] }) =>
    api.post<ApiResponse<Project>>('/projects', data),
  update: (id: string, data: { name?: string; description?: string | null }) =>
    api.put<ApiResponse<Project>>(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),
  addMember: (id: string, data: { userId: string; role?: string }) =>
    api.post<ApiResponse<ProjectMember>>(`/projects/${id}/members`, data),
  removeMember: (id: string, userId: string) =>
    api.delete(`/projects/${id}/members/${userId}`),
};
