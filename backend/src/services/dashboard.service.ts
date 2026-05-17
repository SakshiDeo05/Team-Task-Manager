import { Role, TaskStatus } from '@prisma/client';
import { prisma } from '../utils/prisma';

export const getDashboardStats = async (userId: string, userRole: Role) => {
  const now = new Date();

  const projectWhere =
    userRole === Role.ADMIN
      ? {}
      : {
          OR: [
            { ownerId: userId },
            { members: { some: { userId } } },
          ],
        };

  const taskWhere =
    userRole === Role.ADMIN
      ? {}
      : {
          project: {
            OR: [
              { ownerId: userId },
              { members: { some: { userId } } },
            ],
          },
        };

  const myTasksWhere = { assigneeId: userId };

  const [
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    myTasks,
    tasksByStatus,
    tasksByPriority,
    recentActivity,
  ] = await Promise.all([
    prisma.project.count({ where: projectWhere }),
    prisma.task.count({ where: taskWhere }),
    prisma.task.count({ where: { ...taskWhere, status: TaskStatus.COMPLETED } }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { in: [TaskStatus.TODO, TaskStatus.IN_PROGRESS] },
      },
    }),
    prisma.task.count({
      where: {
        ...taskWhere,
        status: { not: TaskStatus.COMPLETED },
        dueDate: { lt: now },
      },
    }),
    prisma.task.count({ where: myTasksWhere }),
    prisma.task.groupBy({
      by: ['status'],
      where: taskWhere,
      _count: true,
    }),
    prisma.task.groupBy({
      by: ['priority'],
      where: taskWhere,
      _count: true,
    }),
    prisma.activityLog.findMany({
      where: userRole === Role.ADMIN ? {} : { userId },
      include: {
        user: { select: { id: true, name: true } },
        project: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  const myAssignedTasks = await prisma.task.findMany({
    where: {
      assigneeId: userId,
      status: { not: TaskStatus.COMPLETED },
    },
    include: {
      project: { select: { id: true, name: true } },
    },
    orderBy: { dueDate: 'asc' },
    take: 5,
  });

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    myTasks,
    tasksByStatus: tasksByStatus.map((t) => ({
      status: t.status,
      count: t._count,
    })),
    tasksByPriority: tasksByPriority.map((t) => ({
      priority: t.priority,
      count: t._count,
    })),
    recentActivity,
    myAssignedTasks,
  };
};
