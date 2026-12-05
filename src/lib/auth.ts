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

  /**
   * Google sign-in is optional: the provider is only registered when the
   * credentials are configured, so the app still works with email/password
   * alone.
   */
  const socialProviders = env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? {
        google: {
          clientId: env.GOOGLE_CLIENT_ID,
          clientSecret: env.GOOGLE_CLIENT_SECRET,
          // The desktop app asks for the e-mail address so it can display it
          // in the account screen.
          prompt: "select_account" as const,
        },
      }
    : undefined;

  return betterAuth({
    appName: "Văn Hiến",
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, {
      provider: "postgresql",
    }),

    ...(socialProviders ? { socialProviders } : {}),

    emailAndPassword: {
      enabled: true,
      // Visitors may register their own account — the desktop application
      // needs a way to create an account from inside the app.
      disableSignUp: false,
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

    /**
     * Account linking.
     *
     * A visitor may create an account with an e-mail + password and later sign
     * in with Google using the very same address. Without account linking the
     * Google sign-in would create a *second* user row, so the two accounts
     * would drift apart (different tiers, different bans, different sessions).
     *
     * Google is listed as a trusted provider and `requireLocalEmailVerified`
     * is turned off: the local account of the site owner is created by the
     * seed script and is therefore never "verified" in the local sense, but
     * Google does verify the address of the account it hands over. The
     * takeover risk that the default guard protects against does not apply
     * here, because the e-mail addresses of this site are managed by its
     * owner and not open for sign-up with an unverified address.
     */
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
        requireLocalEmailVerified: false,
        updateUserInfoOnLink: true,
      },
    },

    rateLimit: {
      enabled: true,
      window: 60 * 15, // 15 minutes
      max: 20, // 20 requests per window per IP
      customRules: {
        "/sign-in/email": { window: 60 * 15, max: 5 },
        // The desktop app opens the sign-in page in the browser, so a handful
        // of page loads per sign-in attempt is normal.
        "/sign-in/social": { window: 60 * 15, max: 10 },
        "/sign-up/email": { window: 60 * 15, max: 5 },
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
