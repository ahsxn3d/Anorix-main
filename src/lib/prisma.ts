import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const PRISMA_TIMEOUT_MS = 1500;

/** Reject if a Prisma operation hangs (for example a dropped Postgres connection). */
export async function dbQuery<T>(op: Promise<T>, ms = PRISMA_TIMEOUT_MS): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      op,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('prisma timed out after ' + ms + 'ms')), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

const base =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = base;

/**
 * Every query (including $queryRaw) fails over to the caller's catch/fallback
 * if Postgres is down or the connection hangs.
 */
export const prisma = base.$extends({
  query: {
    async $queryRaw({ args, query }) {
      return dbQuery(query(args));
    },
    async $executeRaw({ args, query }) {
      return dbQuery(query(args));
    },
    $allModels: {
      async $allOperations({ args, query }) {
        return dbQuery(query(args));
      },
    },
  },
}) as unknown as PrismaClient;

export default prisma;