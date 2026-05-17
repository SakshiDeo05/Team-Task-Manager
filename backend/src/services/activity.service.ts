import { prisma } from '../utils/prisma';

export const logActivity = async (
  userId: string,
  action: string,
  details?: string,
  projectId?: string
) => {
  await prisma.activityLog.create({
    data: { userId, action, details, projectId },
  });
};
