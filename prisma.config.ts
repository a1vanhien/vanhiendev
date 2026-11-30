// Prisma 7 configuration.
//
// Prisma 7 breaking changes handled here:
//  - The datasource URL is configured here (NOT in schema.prisma).
//  - The seed script is registered here; Prisma 7 no longer auto-seeds after
//    `migrate dev` / `migrate reset` — run `prisma db seed` explicitly.
//  - Env vars are NOT auto-loaded by the Prisma CLI in v7 → `dotenv/config` is
//    imported explicitly.
//
// Docs: https://www.prisma.io/docs/orm/prisma-schema/overview/generators

import { defineConfig } from "prisma/config";
import { loadEnvironment } from "./scripts/load-env";

// Prisma 7 does not auto-load env vars, and `dotenv/config` only reads `.env`.
// The shared loader applies the same precedence as Next.js
// (`.env.example` → `.env` → `.env.local`, real env vars always win).
loadEnvironment();

// A fallback placeholder is used instead of `env("DATABASE_URL")` so that
// database-independent commands (`prisma generate`, `prisma format`) still work
// in CI without a live database. Runtime code validates the real value
// strictly via `src/lib/env.ts` (Zod) and the `verify:env` script.
const FALLBACK_DATABASE_URL =
  "postgresql://postgres:postgres@localhost:5432/portfolio?schema=public";

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },

  datasource: {
    url: process.env.DATABASE_URL ?? FALLBACK_DATABASE_URL,
    ...(process.env.SHADOW_DATABASE_URL
      ? { shadowDatabaseUrl: process.env.SHADOW_DATABASE_URL }
      : {}),
  },
});
