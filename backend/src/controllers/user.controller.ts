import { Request, Response } from 'express';
import * as userService from '../services/user.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const users = await userService.getUsers(req.query.search as string);
  res.json({ success: true, data: users });
});
