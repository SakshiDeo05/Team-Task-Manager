import { prisma } from '../utils/prisma';

export const getUsers = async (search?: string) => {
  return prisma.user.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        }
      : undefined,
    select: { id: true, name: true, email: true, role: true },
    orderBy: { name: 'asc' },
    take: 50,
  });
};
