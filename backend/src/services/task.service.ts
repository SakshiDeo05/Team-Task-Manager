import { Role, TaskStatus, TaskPriority, Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { logActivity } from './activity.service';

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true } },
  creator: { select: { id: true, name: true, email: true } },
  project: { select: { id: true, name: true } },
};

export const getTasks = async (
  userId: string,
  userRole: Role,
  filters: {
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
) => {
  const page = filters.page || 1;
  const limit = Math.min(filters.limit || 20, 100);
  const skip = (page - 1) * limit;

  const where: Prisma.TaskWhereInput = {};

  if (userRole !== Role.ADMIN) {
    where.project = {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } },
      ],
    };
  }

  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;
  if (filters.assigneeId) where.assigneeId = filters.assigneeId;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const orderBy: Prisma.TaskOrderByWithRelationInput = {};
  const sortField = filters.sortBy || 'createdAt';
  const sortOrder = filters.sortOrder || 'desc';
  if (sortField === 'priority') {
    orderBy.priority = sortOrder;
  } else if (sortField === 'dueDate') {
    orderBy.dueDate = sortOrder;
  } else if (sortField === 'title') {
    orderBy.title = sortOrder;
  } else {
    orderBy.createdAt = sortOrder;
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, total, page, limit, totalPages: Math.ceil(total / limit) };
};

export const getTaskById = async (id: string, userId: string, userRole: Role) => {
  const task = await prisma.task.findUnique({
    where: { id },
    include: taskInclude,
  });
  if (!task) throw new AppError('Task not found', 404);
  await assertTaskAccess(task.projectId, userId, userRole);
  return task;
};

export const createTask = async (
  userId: string,
  userRole: Role,
  data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    projectId: string;
    assigneeId?: string | null;
  }
) => {
  await assertTaskAdmin(data.projectId, userId, userRole);

  if (data.assigneeId) {
    await assertProjectMember(data.projectId, data.assigneeId);
  }

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      status: data.status || TaskStatus.TODO,
      priority: data.priority || TaskPriority.MEDIUM,
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      projectId: data.projectId,
      assigneeId: data.assigneeId,
      creatorId: userId,
    },
    include: taskInclude,
  });
  await logActivity(userId, 'TASK_CREATED', `Created task: ${task.title}`, data.projectId);
  return task;
};

export const updateTask = async (
  id: string,
  userId: string,
  userRole: Role,
  data: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: string | null;
    assigneeId?: string | null;
  }
) => {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw new AppError('Task not found', 404);

  const isAssignee = task.assigneeId === userId;
  const updateKeys = Object.keys(data).filter(
    (k) => data[k as keyof typeof data] !== undefined
  );
  const statusOnly = updateKeys.length === 1 && updateKeys[0] === 'status';

  if (userRole === Role.ADMIN) {
    // Global admin can update any task
  } else {
    try {
      await assertTaskAdmin(task.projectId, userId, userRole);
    } catch {
      if (isAssignee && statusOnly) {
        // Assignee may update only their task status
      } else {
        throw new AppError(
          isAssignee
            ? 'Members can only update status of assigned tasks'
            : 'Access denied',
          403
        );
      }
    }
  }

  if (data.assigneeId) {
    await assertProjectMember(task.projectId, data.assigneeId);
  }

  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...data,
      dueDate: data.dueDate !== undefined
        ? data.dueDate ? new Date(data.dueDate) : null
        : undefined,
    },
    include: taskInclude,
  });
  await logActivity(userId, 'TASK_UPDATED', `Updated task: ${updated.title}`, task.projectId);
  return updated;
};

export const deleteTask = async (id: string, userId: string, userRole: Role) => {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) throw new AppError('Task not found', 404);
  await assertTaskAdmin(task.projectId, userId, userRole);

  await prisma.task.delete({ where: { id } });
  await logActivity(userId, 'TASK_DELETED', `Deleted task: ${task.title}`, task.projectId);
};

const assertProjectMember = async (projectId: string, memberUserId: string) => {
  const member = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: memberUserId } },
  });
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!member && project?.ownerId !== memberUserId) {
    throw new AppError('Assignee must be a project member', 400);
  }
};

const assertTaskAccess = async (projectId: string, userId: string, userRole: Role) => {
  if (userRole === Role.ADMIN) return;
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
  if (!project) throw new AppError('Project not found', 404);
  const hasAccess =
    project.ownerId === userId || project.members.some((m) => m.userId === userId);
  if (!hasAccess) throw new AppError('Access denied', 403);
};

const assertTaskAdmin = async (projectId: string, userId: string, userRole: Role) => {
  if (userRole === Role.ADMIN) return;
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError('Project not found', 404);
  if (project.ownerId === userId) return;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId } },
  });
  if (!membership || membership.role !== 'ADMIN') {
    throw new AppError('Only admins can manage tasks', 403);
  }
};
