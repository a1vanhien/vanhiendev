/**
 * Environment loader for CLI scripts.
 *
 * Next.js loads `.env.local` automatically, but standalone scripts (Prisma
 * config, seed, verification) do not — `dotenv/config` only reads `.env`.
 *
 * This loader applies the same precedence as Next.js:
 *   1. Real environment variables always win (never overwritten).
 *   2. `.env.local`  — local overrides, gitignored.
 *   3. `.env`        — shared defaults.
 *   4. `.env.example` — used only as a last-resort fallback so that a fresh
 *      clone can still run `npm run verify:env` and report what is missing.
 */

import { config as loadEnv } from "dotenv";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Ordered by DECREASING precedence.
 *
 * `dotenv` never overwrites a variable that is already set, so the
 * highest-precedence file must be loaded FIRST — the first file to define a
 * variable is the one that sticks.
 */
const ENV_FILES = [".env.local", ".env", ".env.example"] as const;

export function loadEnvironment(): void {
  for (const file of ENV_FILES) {
    const path = resolve(process.cwd(), file);
    if (!existsSync(path)) continue;

    // `override: false` guarantees that a value already present in the real
    // environment is never replaced by a file value.
    loadEnv({ path, override: false });
  }
}
