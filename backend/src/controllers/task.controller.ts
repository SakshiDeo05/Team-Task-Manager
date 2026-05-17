import { Request, Response } from 'express';
import * as taskService from '../services/task.service';
import { asyncHandler } from '../utils/asyncHandler';
import { TaskStatus, TaskPriority } from '@prisma/client';

export const getTasks = asyncHandler(async (req: Request, res: Response) => {
  const result = await taskService.getTasks(req.user!.id, req.user!.role, {
    projectId: req.query.projectId as string,
    status: req.query.status as TaskStatus,
    priority: req.query.priority as TaskPriority,
    assigneeId: req.query.assigneeId as string,
    search: req.query.search as string,
    page: req.query.page ? parseInt(req.query.page as string) : undefined,
    limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
    sortBy: req.query.sortBy as string,
    sortOrder: req.query.sortOrder as 'asc' | 'desc',
  });
  res.json({ success: true, data: result });
});

export const getTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.getTaskById(req.params.id, req.user!.id, req.user!.role);
  res.json({ success: true, data: task });
});

export const createTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.createTask(req.user!.id, req.user!.role, req.body);
  res.status(201).json({ success: true, data: task });
});

export const updateTask = asyncHandler(async (req: Request, res: Response) => {
  const task = await taskService.updateTask(
    req.params.id,
    req.user!.id,
    req.user!.role,
    req.body
  );
  res.json({ success: true, data: task });
});

export const deleteTask = asyncHandler(async (req: Request, res: Response) => {
  await taskService.deleteTask(req.params.id, req.user!.id, req.user!.role);
  res.json({ success: true, message: 'Task deleted successfully' });
});
