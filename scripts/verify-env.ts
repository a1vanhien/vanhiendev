/**
 * Verify that the environment is correctly configured.
 *
 * Run with: `npm run verify:env`
 * Exits with a non-zero code and an actionable message on any problem.
 */

import { loadEnvironment } from "./load-env";

loadEnvironment();

import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  NEXT_PUBLIC_SITE_URL: z.url(),
  REVALIDATE_SECRET: z.string().min(16),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().int().positive().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  CONTACT_TO_EMAIL: z.email().optional(),
  RESEND_API_KEY: z.string().optional(),
  UPLOAD_DIR: z.string().default("./public/uploads"),
  MAX_UPLOAD_MB: z.coerce.number().positive().default(5),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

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

const parsed = schema.safeParse(
  Object.fromEntries(
    Object.entries(process.env).map(([key, value]) => [key, emptyStringAsUndefined(value)]),
  ),
);

if (!parsed.success) {
  console.error("\n✗ Environment configuration is invalid:\n");
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  }
  console.error("\nCopy .env.example to .env.local and fill in the required values.\n");
  process.exit(1);
}

const env = parsed.data;
const warnings: string[] = [];

// --- Cross-field consistency checks ---------------------------------------

if (env.BETTER_AUTH_URL !== env.NEXT_PUBLIC_SITE_URL) {
  warnings.push(
    `BETTER_AUTH_URL ("${env.BETTER_AUTH_URL}") differs from NEXT_PUBLIC_SITE_URL ("${env.NEXT_PUBLIC_SITE_URL}"). ` +
      `They should normally match.`,
  );
}

if (env.BETTER_AUTH_URL.startsWith("http://") && env.NODE_ENV === "production") {
  warnings.push("BETTER_AUTH_URL uses http:// in production — it should be https://.");
}

const hasSmtp = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD);
const hasResend = Boolean(env.RESEND_API_KEY);

if (hasSmtp && hasResend) {
  warnings.push(
    "Both SMTP_* and RESEND_API_KEY are set. Configure exactly one mail provider.",
  );
}

if (!hasSmtp && !hasResend) {
  warnings.push(
    "No mail provider configured — contact-form messages will be stored in the database " +
      "and shown in the admin dashboard, but no email will be sent.",
  );
}

if (!env.CONTACT_TO_EMAIL) {
  warnings.push("CONTACT_TO_EMAIL is not set — contact messages will not be emailed.");
}

// --- Secret strength -------------------------------------------------------

if (env.BETTER_AUTH_SECRET === "replace-with-a-long-random-string-at-least-32-chars") {
  warnings.push("BETTER_AUTH_SECRET is still the placeholder value from .env.example.");
}

if (env.REVALIDATE_SECRET === "replace-with-a-random-hex-string") {
  warnings.push("REVALIDATE_SECRET is still the placeholder value from .env.example.");
}

// --- Result ----------------------------------------------------------------

if (warnings.length > 0) {
  console.warn("\n⚠ Environment is valid, but there are warnings:\n");
  for (const warning of warnings) {
    console.warn(`  - ${warning}`);
  }
  console.warn("");
}

console.info("✓ Environment configuration is valid.\n");
