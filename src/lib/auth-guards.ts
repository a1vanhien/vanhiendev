import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";

/**
 * Authentication & authorization guards.
 *
 * Three independent layers protect the admin area:
 *
 *  1. **Edge gate** — `src/proxy.ts` rejects requests to `/admin/*` that do
 *     not carry a session cookie. This is the cheap first pass.
 *  2. **Layout gate** — `src/app/admin/layout.tsx` calls {@link requireAdmin}.
 *     This is the authoritative page-level check.
 *  3. **Action gate** — every Server Action calls {@link requireAdmin} before
 *     touching the database. A Server Action is a public HTTP endpoint and can
 *     be invoked directly, so this is the only check that actually matters for
 *     mutations.
 *
 * The role is read from the `user.role` column, which the `admin` plugin
 * populates with `"admin"` for the seeded administrator.
 */

/** The session, or `null` when the visitor is not signed in. */
export async function getSession() {
  const auth = getAuth();
  return auth.api.getSession({ headers: await headers() });
}

/** The session of a signed-in admin, or `null`. */
export async function getAdminSession() {
  const session = await getSession();
  if (!session) return null;
  if (session.user.role !== "admin") return null;
  return session;
}

/**
 * Require an admin session, or redirect to the login page.
 *
 * Used by the admin layout. `next` is validated against an internal-path
 * allowlist so the parameter can never be used for an open redirect.
 */
export async function requireAdmin(next?: string): Promise<Awaited<ReturnType<typeof getAdminSession>>> {
  const session = await getAdminSession();

  if (!session) {
    const target = safeNext(next);
    redirect(target);
  }

  return session;
}

/**
 * Require an admin session, or throw.
 *
 * Used by Server Actions. Throwing (rather than redirecting) keeps the
 * mutation atomic: nothing is written when the check fails.
 */
export async function requireAdminAction(): Promise<NonNullable<Awaited<ReturnType<typeof getAdminSession>>>> {
  const session = await getAdminSession();

  if (!session) {
    throw new Error("UNAUTHORIZED");
  }

  return session;
}

/**
 * Validate the `next` query parameter.
 *
 * Only same-site absolute paths are allowed — anything that starts with `//`,
 * contains a scheme, or is not a path is rejected.
 */
export function safeNext(next: string | undefined | null): string {
  if (!next) return "/admin";

  if (!next.startsWith("/") || next.startsWith("//")) return "/admin";
  if (next.includes("\\") || next.includes(":")) return "/admin";

  return next;
}
