import { PrismaClient } from '@prisma/client';

export const prisma = globalThis.__trendcartPrisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalThis.__trendcartPrisma = prisma;
