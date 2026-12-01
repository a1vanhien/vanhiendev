/**
 * Local PostgreSQL server for development (PGlite over TCP).
 *
 * WHY THIS EXISTS
 * ---------------
 * Some development machines have no PostgreSQL server installed and no
 * container runtime available. PGlite is a real PostgreSQL engine compiled to
 * WebAssembly. `@electric-sql/pglite-socket` exposes it as a server speaking
 * the standard PostgreSQL wire protocol over TCP.
 *
 * That means everything downstream works unchanged:
 *  - The application connects with a normal `DATABASE_URL`.
 *  - The Prisma CLI works: `prisma migrate deploy`, `prisma db seed`,
 *    `prisma studio`.
 *  - `psql` and any other Postgres client can connect to it.
 *
 * SCOPE / LIMITATIONS
 * -------------------
 *  - Development and CI only. Production always uses a real PostgreSQL server.
 *  - PGlite is a single embedded instance; queries are serialised internally.
 *  - Data is persisted to the `.pglite` directory, so it survives restarts.
 *
 * Usage:
 *   npx tsx scripts/dev-postgres.ts          # start on port 5432
 *   npx tsx scripts/dev-postgres.ts --port 5433
 */

import { rm } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

/** Filesystem location for the PGlite data directory. */
export const PGLITE_DATA_DIR = process.env.PGLITE_DATA_DIR ?? "./.pglite";

/** Parse `--port <n>` from the CLI arguments. */
function parsePort(): number {
  const index = process.argv.indexOf("--port");
  const flagValue = index >= 0 ? process.argv[index + 1] : undefined;

  if (flagValue !== undefined) {
    const parsed = Number.parseInt(flagValue, 10);
    if (Number.isFinite(parsed)) return parsed;
  }

  const fromEnv = Number.parseInt(process.env.PGLITE_PORT ?? "5432", 10);
  return Number.isFinite(fromEnv) ? fromEnv : 5432;
}

async function main(): Promise<void> {
  const port = parsePort();
  const host = "127.0.0.1";

  if (process.argv.includes("--reset")) {
    console.info(`→ Resetting database at ${PGLITE_DATA_DIR}...`);
    await rm(PGLITE_DATA_DIR, { recursive: true, force: true });
  }

  const db = new PGlite(PGLITE_DATA_DIR);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    port,
    host,
    // `next build` prerenders pages with several workers in parallel, and each
    // worker opens its own connection pool. A small limit here makes the build
    // fail intermittently with "Server has closed the connection", which used
    // to bake bogus 404 pages into the build output.
    maxConnections: 50,
    debug: false,
  });

  await server.start();

  console.info(`\n✓ PGlite PostgreSQL server listening`);
  console.info(`  connection string: postgresql://postgres:postgres@${host}:${port}/postgres`);
  console.info(`  data directory:    ${PGLITE_DATA_DIR}`);
  console.info(`  press Ctrl+C to stop\n`);

  const shutdown = async (): Promise<void> => {
    console.info("\n→ Shutting down...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((error: unknown) => {
  console.error("✗ Failed to start PGlite server:", error);
  process.exitCode = 1;
});
