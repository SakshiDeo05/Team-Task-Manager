export type Role = 'ADMIN' | 'MEMBER';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'COMPLETED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type ProjectMemberRole = 'ADMIN' | 'MEMBER';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt?: string;
}

export interface ProjectMember {
  id: string;
  userId: string;
  role: ProjectMemberRole;
  user: Pick<User, 'id' | 'name' | 'email' | 'role'>;
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  ownerId: string;
  owner: Pick<User, 'id' | 'name' | 'email'>;
  members: ProjectMember[];
  _count?: { tasks: number };
  tasks?: Task[];
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  projectId: string;
  assigneeId?: string | null;
  creatorId: string;
  assignee?: Pick<User, 'id' | 'name' | 'email'> | null;
  creator?: Pick<User, 'id' | 'name' | 'email'>;
  project?: { id: string; name: string };
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  overdueTasks: number;
  myTasks: number;
  tasksByStatus: { status: TaskStatus; count: number }[];
  tasksByPriority: { priority: TaskPriority; count: number }[];
  recentActivity: ActivityLog[];
  myAssignedTasks: (Task & { project: { id: string; name: string } })[];
}

export interface ActivityLog {
  id: string;
  action: string;
  details?: string | null;
  createdAt: string;
  user: Pick<User, 'id' | 'name'>;
  project?: { id: string; name: string } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedTasks {
  tasks: Task[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
