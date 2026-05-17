import { Request, Response } from 'express';
import * as projectService from '../services/project.service';
import { asyncHandler } from '../utils/asyncHandler';
import { ProjectMemberRole } from '@prisma/client';

export const getProjects = asyncHandler(async (req: Request, res: Response) => {
  const projects = await projectService.getProjects(req.user!.id, req.user!.role);
  res.json({ success: true, data: projects });
});

export const getProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.getProjectById(
    req.params.id,
    req.user!.id,
    req.user!.role
  );
  res.json({ success: true, data: project });
});

export const createProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.createProject(req.user!.id, req.body);
  res.status(201).json({ success: true, data: project });
});

export const updateProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await projectService.updateProject(
    req.params.id,
    req.user!.id,
    req.user!.role,
    req.body
  );
  res.json({ success: true, data: project });
});

export const deleteProject = asyncHandler(async (req: Request, res: Response) => {
  await projectService.deleteProject(req.params.id, req.user!.id, req.user!.role);
  res.json({ success: true, message: 'Project deleted successfully' });
});

export const addMember = asyncHandler(async (req: Request, res: Response) => {
  const member = await projectService.addMember(
    req.params.id,
    req.user!.id,
    req.user!.role,
    req.body.userId,
    req.body.role as ProjectMemberRole
  );
  res.status(201).json({ success: true, data: member });
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await projectService.removeMember(
    req.params.id,
    req.user!.id,
    req.user!.role,
    req.params.userId
  );
  res.json({ success: true, message: 'Member removed successfully' });
});
