import { Role, ProjectMemberRole } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { logActivity } from './activity.service';

const projectInclude = {
  owner: { select: { id: true, name: true, email: true } },
  members: {
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  },
  _count: { select: { tasks: true } },
};

export const getProjects = async (userId: string, userRole: Role) => {
  if (userRole === Role.ADMIN) {
    return prisma.project.findMany({
      include: projectInclude,
      orderBy: { updatedAt: 'desc' },
    });
  }
  return prisma.project.findMany({
    where: {
      OR: [
        { ownerId: userId },
        { members: { some: { userId } } },
      ],
    },
    include: projectInclude,
    orderBy: { updatedAt: 'desc' },
  });
};

export const getProjectById = async (id: string, userId: string, userRole: Role) => {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      ...projectInclude,
      tasks: {
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          creator: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!project) throw new AppError('Project not found', 404);
  await assertProjectAccess(project, userId, userRole);
  return project;
};

export const createProject = async (
  userId: string,
  data: { name: string; description?: string; memberIds?: string[] }
) => {
  const memberIds = data.memberIds?.filter((id) => id !== userId) || [];
  const project = await prisma.project.create({
    data: {
      name: data.name,
      description: data.description,
      ownerId: userId,
      members: {
        create: [
          { userId, role: ProjectMemberRole.ADMIN },
          ...memberIds.map((uid) => ({ userId: uid, role: ProjectMemberRole.MEMBER })),
        ],
      },
    },
    include: projectInclude,
  });
  await logActivity(userId, 'PROJECT_CREATED', `Created project: ${project.name}`, project.id);
  return project;
};

export const updateProject = async (
  id: string,
  userId: string,
  userRole: Role,
  data: { name?: string; description?: string | null }
) => {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw new AppError('Project not found', 404);
  await assertProjectAdmin(project, userId, userRole);

  const updated = await prisma.project.update({
    where: { id },
    data,
    include: projectInclude,
  });
  await logActivity(userId, 'PROJECT_UPDATED', `Updated project: ${updated.name}`, id);
  return updated;
};

export const deleteProject = async (id: string, userId: string, userRole: Role) => {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) throw new AppError('Project not found', 404);
  await assertProjectAdmin(project, userId, userRole);

  await prisma.project.delete({ where: { id } });
  await logActivity(userId, 'PROJECT_DELETED', `Deleted project: ${project.name}`);
};

export const addMember = async (
  projectId: string,
  userId: string,
  userRole: Role,
  memberUserId: string,
  memberRole: ProjectMemberRole = ProjectMemberRole.MEMBER
) => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError('Project not found', 404);
  await assertProjectAdmin(project, userId, userRole);

  const memberUser = await prisma.user.findUnique({ where: { id: memberUserId } });
  if (!memberUser) throw new AppError('User not found', 404);

  const member = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId, userId: memberUserId } },
    create: { projectId, userId: memberUserId, role: memberRole },
    update: { role: memberRole },
    include: { user: { select: { id: true, name: true, email: true, role: true } } },
  });
  await logActivity(userId, 'MEMBER_ADDED', `Added ${memberUser.name} to project`, projectId);
  return member;
};

export const removeMember = async (
  projectId: string,
  userId: string,
  userRole: Role,
  memberUserId: string
) => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError('Project not found', 404);
  await assertProjectAdmin(project, userId, userRole);
  if (project.ownerId === memberUserId) {
    throw new AppError('Cannot remove project owner', 400);
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId: memberUserId } },
  });
  await logActivity(userId, 'MEMBER_REMOVED', `Removed member from project`, projectId);
};

const assertProjectAccess = async (
  project: { ownerId: string; members: { userId: string }[] },
  userId: string,
  userRole: Role
) => {
  if (userRole === Role.ADMIN) return;
  const isMember =
    project.ownerId === userId || project.members.some((m) => m.userId === userId);
  if (!isMember) throw new AppError('Access denied to this project', 403);
};

const assertProjectAdmin = async (
  project: { ownerId: string; id: string },
  userId: string,
  userRole: Role
) => {
  if (userRole === Role.ADMIN) return;
  if (project.ownerId === userId) return;
  const membership = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId: project.id, userId } },
  });
  if (!membership || membership.role !== ProjectMemberRole.ADMIN) {
    throw new AppError('Only project admins can perform this action', 403);
  }
};
