import { PrismaClient } from '@prisma/client';

/**
 * Prisma client for client accounts (sign-in, sign-up, password resets).
 * Uses DATABASE_URL like the rest of the site. AUTH_DATABASE_URL, when set,
 * points auth at a different database (for example a local throwaway Postgres
 * while testing) without touching the main connection.
 * No 1.5s timeout wrapper here: a cold database should slow a sign-in, not fail it.
 */
const g = globalThis as unknown as { anorixAuthDb?: PrismaClient };
const url = process.env.AUTH_DATABASE_URL || undefined;

export const authDb =
  g.anorixAuthDb ??
  new PrismaClient({
    ...(url ? { datasourceUrl: url } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') g.anorixAuthDb = authDb;

export default authDb;
