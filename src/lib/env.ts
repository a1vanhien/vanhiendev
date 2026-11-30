import "server-only";

import { z } from "zod";

/**
 * Zod-validated access to environment variables.
 *
 * Every environment read in the application goes through this module so that
 * misconfiguration fails fast with an actionable message, and so that secrets
 * are never accidentally read with a non-validated `process.env` access.
 *
 * This module is server-only — never import it from a Client Component.
 */

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // --- Database -----------------------------------------------------------
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_DATABASE_URL: z.string().optional(),
  SHADOW_DATABASE_URL: z.string().optional(),

  // --- Auth ---------------------------------------------------------------
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL must be a valid URL"),

  // --- Site ---------------------------------------------------------------
  NEXT_PUBLIC_SITE_URL: z.url("NEXT_PUBLIC_SITE_URL must be a valid URL"),
  REVALIDATE_SECRET: z.string().min(16, "REVALIDATE_SECRET must be at least 16 characters"),

  // --- Mail (optional) ----------------------------------------------------
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  CONTACT_TO_EMAIL: z.email().optional(),
  RESEND_API_KEY: z.string().optional(),

  // --- Uploads ------------------------------------------------------------
  UPLOAD_DIR: z.string().default("./public/uploads"),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(5),

  // --- Logging ------------------------------------------------------------
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

/**
 * Parse and cache the server environment.
 *
 * Throws a readable error listing every problem, rather than failing later
 * with an obscure runtime error.
 *
 * @param strict - When `false`, variables that are only needed at runtime (the
 *   database URL and the mail provider) are allowed to be missing. This is used
 *   during `next build`, where page-data collection must not require a live
 *   database.
 */
export function getServerEnv({ strict = true }: { strict?: boolean } = {}): ServerEnv {
  if (cached) return cached;

  const schema = strict
    ? serverEnvSchema
    : serverEnvSchema.partial().extend({
        NODE_ENV: serverEnvSchema.shape.NODE_ENV,
        SMTP_PORT: serverEnvSchema.shape.SMTP_PORT,
        UPLOAD_DIR: serverEnvSchema.shape.UPLOAD_DIR,
        MAX_UPLOAD_MB: serverEnvSchema.shape.MAX_UPLOAD_MB,
        LOG_LEVEL: serverEnvSchema.shape.LOG_LEVEL,
      });

  const parsed = schema.safeParse(process.env);

  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("\n");
    throw new Error(
      `Invalid environment configuration:\n${details}\n\n` +
        `Copy .env.example to .env.local and fill in the required values.`,
    );
  }

  cached = parsed.data as ServerEnv;
  return cached;
}

/**
 * Client-safe public variables.
 * Only non-secret, explicitly public values may live here.
 */
export const publicEnv = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;
