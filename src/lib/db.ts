import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { getServerEnv } from "@/lib/env";

/**
 * Prisma 7 client singleton.
 *
 * Prisma 7 breaking changes handled here:
 *  - A driver adapter is REQUIRED for every database (Rust query engine removed).
 *  - The client is generated into `src/generated/prisma` (not node_modules).
 *
 * Next.js dev mode re-evaluates modules on every hot reload; caching the
 * client on `globalThis` prevents exhausting the PostgreSQL connection pool.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  // `strict: false` during `next build`: page-data collection must not require
  // a live database. Runtime requests use the strict schema (see getServerEnv).
  const env = getServerEnv({ strict: process.env.NEXT_PHASE !== "phase-production-build" });

  const adapter = new PrismaPg({
    connectionString: env.DIRECT_DATABASE_URL ?? env.DATABASE_URL,
    // Prisma 7 uses `pg` directly and therefore enforces TLS certificate
    // validation. Local development without TLS must disable it explicitly.
    ssl: env.NODE_ENV === "production" ? undefined : { rejectUnauthorized: false },
    max: 10,
  });

  return new PrismaClient({
    adapter,
    log: env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV === "development") {
  globalForPrisma.prisma = prisma;
}
