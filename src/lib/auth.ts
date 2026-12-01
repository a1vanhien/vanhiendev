import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { admin as adminPlugin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

/**
 * The better-auth server instance.
 *
 *better-auth is configured with:
 *  - the Prisma adapter, so sessions live in the `session` table and can be
 *    revoked immediately (important for the admin panel);
 *  - email/password authentication, with sign-up disabled — the only account
 *    is created by the seed script (`prisma/seed.ts`);
 *  - the `admin` plugin, which adds the `role` claim (`admin` / `user`) and
 *    the ban/impersonation primitives;
 *  - `nextCookies()`, which makes the library write its cookies through
 *    Next.js' `cookies()` API (required for Server Actions).
 *
 * The instance is created lazily so that importing this module does not
 * require a database connection — `next build` must be able to prerender the
 * public pages on a machine without Postgres.
 */

let cached: Auth | null = null;

function createAuth() {
  const env = getServerEnv({ strict: false });

  return betterAuth({
    appName: "Developer Portfolio",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),

    emailAndPassword: {
      enabled: true,
      // The seeded admin account is the only way in; visitors can never
      // register an account of their own.
      disableSignUp: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
      requireEmailVerification: false,
    },

    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh the session once a day
      cookieCache: {
        enabled: false,
      },
    },

    advanced: {
      useSecureCookies: env.BETTER_AUTH_URL.startsWith("https://"),
      cookiePrefix: "better-auth",
      defaultCookieAttributes: {
        sameSite: "lax",
      },
    },

    trustedOrigins: [env.BETTER_AUTH_URL, env.NEXT_PUBLIC_SITE_URL].filter(
      (origin): origin is string => Boolean(origin),
    ),

    rateLimit: {
      enabled: true,
      window: 60 * 15, // 15 minutes
      max: 20, // 20 requests per window per IP
      customRules: {
        "/sign-in/email": { window: 60 * 15, max: 5 },
      },
    },

    plugins: [adminPlugin({ defaultRole: "user", adminRoles: ["admin"] }), nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

/** The lazily-created auth instance. */
export function getAuth(): Auth {
  cached ??= createAuth();
  return cached;
}
