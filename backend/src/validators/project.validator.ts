import { z } from 'zod';

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Project name is required').max(200),
    description: z.string().max(2000).optional(),
    memberIds: z.array(z.string()).optional(),
  }),
});

export const updateProjectSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    name: z.string().min(1).max(200).optional(),
    description: z.string().max(2000).optional().nullable(),
  }),
});

export const projectIdSchema = z.object({
  params: z.object({ id: z.string() }),
});

export const addMemberSchema = z.object({
  params: z.object({ id: z.string() }),
  body: z.object({
    userId: z.string(),
    role: z.enum(['ADMIN', 'MEMBER']).optional(),
  }),
});

export const removeMemberSchema = z.object({
  params: z.object({
    id: z.string(),
    userId: z.string(),
  }),
});
