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

  // TLS mode for the database connection.
  //
  //  - `verify-full` — full certificate validation. The production default.
  //  - `no-verify`   — TLS without certificate validation. The development
  //                    default, for a local server with a self-signed cert.
  //  - `disable`     — no TLS handshake at all. Required by the local PGlite
  //                    development server, which speaks plain Postgres.
  //
  // Note that `next build` sets NODE_ENV=production, so the environment
  // variable is what decides the mode — not NODE_ENV alone. Otherwise a
  // production build against a local database would fail to prerender.
  const sslMode = env.DATABASE_SSL ?? (env.NODE_ENV === "production" ? "verify-full" : "no-verify");

  const ssl =
    sslMode === "disable"
      ? false
      : sslMode === "verify-full"
        ? { rejectUnauthorized: true }
        : { rejectUnauthorized: false };

  const adapter = new PrismaPg({
    connectionString: env.DIRECT_DATABASE_URL ?? env.DATABASE_URL,
    ssl,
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
