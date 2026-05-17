import { Request, Response } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const stats = await dashboardService.getDashboardStats(req.user!.id, req.user!.role);
  res.json({ success: true, data: stats });
});
