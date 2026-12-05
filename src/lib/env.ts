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

/**
 * Treats an empty string as an unset value.
 *
 * `.env` files commonly declare optional variables as `SMTP_HOST=""`. Without
 * this, such a value would fail validation for fields that have a stricter
 * format (e.g. `CONTACT_TO_EMAIL`), even though the variable is clearly
 * "not configured".
 */
const emptyStringAsUndefined = (value: unknown): unknown =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  // --- Database -----------------------------------------------------------
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_DATABASE_URL: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  SHADOW_DATABASE_URL: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  /**
   * TLS mode for the database connection.
   * - `disable`     — no TLS handshake at all (local PGlite development server).
   * - `no-verify`   — TLS, but the server certificate is not validated.
   * - `verify-full` — TLS with full certificate validation.
   *
   * Left undefined so that the default can depend on `NODE_ENV` — production
   * defaults to `verify-full`, everything else to `no-verify`.
   */
  DATABASE_SSL: z.enum(["disable", "no-verify", "verify-full"]).optional(),

  // --- Auth ---------------------------------------------------------------
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL must be a valid URL"),

  /**
   * Google OAuth client credentials.
   *
   * Optional: when they are absent the Google sign-in button is not rendered
   * and only email/password sign-in is available. When present, the Google
   * social provider is enabled on the better-auth instance.
   */
  GOOGLE_CLIENT_ID: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  GOOGLE_CLIENT_SECRET: z.preprocess(emptyStringAsUndefined, z.string().optional()),

  /**
   * The desktop application identifier the entitlements API serves.
   *
   * The desktop app sends `?app=<this value>` and the server must answer
   * for the same identifier, otherwise the client rejects the response.
   */
  DESKTOP_APP_ID: z.string().default("hien-monitor"),

  /**
   * The custom URL scheme the desktop app registers with the OS.
   *
   * After a successful sign-in the server redirects the browser to
   * `<DESKTOP_SCHEME>://auth?token=<jwt>&state=<state>` so the running app can
   * pick the token up. Only schemes listed here are accepted.
   */
  DESKTOP_SCHEME: z.string().default("hienmonitor"),

  /**
   * Lifetime of a desktop access token, in seconds (default 30 days).
   */
  DESKTOP_TOKEN_TTL: z.coerce.number().int().positive().default(60 * 60 * 24 * 30),

  // --- Site ---------------------------------------------------------------
  NEXT_PUBLIC_SITE_URL: z.url("NEXT_PUBLIC_SITE_URL must be a valid URL"),
  REVALIDATE_SECRET: z.string().min(16, "REVALIDATE_SECRET must be at least 16 characters"),

  // --- Mail (optional) ----------------------------------------------------
  SMTP_HOST: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  SMTP_PASSWORD: z.preprocess(emptyStringAsUndefined, z.string().optional()),
  CONTACT_TO_EMAIL: z.preprocess(emptyStringAsUndefined, z.email().optional()),
  RESEND_API_KEY: z.preprocess(emptyStringAsUndefined, z.string().optional()),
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
        DATABASE_SSL: serverEnvSchema.shape.DATABASE_SSL,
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
