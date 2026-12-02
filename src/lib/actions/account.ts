"use server";

import { headers } from "next/headers";
import { getAuth } from "@/lib/auth";
import { requireAdminAction } from "@/lib/auth-guards";
import {
  type AdminActionResult,
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/lib/validation/admin";

/**
 * The account write layer.
 *
 * It handles the operations that belong to the signed-in administrator
 * rather than to the portfolio content: changing the password and reviewing
 * the active sessions.
 */

/** Map a Zod issue to a field-level error. */
function collectErrors(error: {
  issues: { path: PropertyKey[]; message: string }[];
}): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/**
 * Change the administrator's password.
 *
 * The password hash is written by better-auth itself, so the new password
 * is validated against the same rules the sign-in form uses (minimum
 * length, hashing algorithm, session revocation).
 */
export async function changePassword(input: ChangePasswordInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;

  try {
    const auth = getAuth();

    await auth.api.changePassword({
      body: {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: data.revokeOtherSessions ?? true,
      },
      headers: await headers(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The password could not be changed.";

    // better-auth rejects a wrong current password with INVALID_PASSWORD.
    if (message.includes("INVALID_PASSWORD") || message.includes("Invalid password")) {
      return { ok: false, errors: { currentPassword: "The current password is incorrect." } };
    }

    if (message.includes("PASSWORD_TOO_SHORT") || message.includes("too short")) {
      return {
        ok: false,
        errors: { newPassword: "The new password must be at least 8 characters." },
      };
    }

    if (message.includes("PASSWORD_TOO_LONG") || message.includes("too long")) {
      return { ok: false, errors: { newPassword: "The new password is too long." } };
    }

    return { ok: false, message: "The password could not be changed. Please try again." };
  }

  return { ok: true };
}

/**
 * List the active sessions of the signed-in administrator.
 *
 * Used by the account page to show where the account is signed in and to
 * offer a way to sign the other devices out. It never throws — a failure
 * simply means "no list to show".
 */
export async function listSessions(): Promise<
  { id: string; createdAt: string; expiresAt: string; current: boolean }[]
> {
  try {
    await requireAdminAction();
  } catch {
    return [];
  }

  try {
    const auth = getAuth();
    const requestHeaders = await headers();

    const sessions = await auth.api.listSessions({ headers: requestHeaders });
    const current = await auth.api.getSession({ headers: requestHeaders });

    return sessions.map((session) => ({
      id: session.id,
      createdAt: new Date(session.createdAt).toISOString(),
      expiresAt: new Date(session.expiresAt).toISOString(),
      current: session.id === current?.session.id,
    }));
  } catch {
    return [];
  }
}

/** Revoke every session except the one making the request. */
export async function revokeOtherSessions(): Promise<AdminActionResult> {
  await requireAdminAction();

  const auth = getAuth();
  const requestHeaders = await headers();

  try {
    await auth.api.revokeOtherSessions({ headers: requestHeaders });
  } catch {
    return { ok: false, message: "The other sessions could not be signed out." };
  }

  return { ok: true };
}
