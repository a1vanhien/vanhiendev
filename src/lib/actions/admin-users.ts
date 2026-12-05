"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guards";
import { getAuth } from "@/lib/auth";
import { DESKTOP_APP_ID, normaliseTier, type Tier } from "@/lib/desktop";
import type { AdminActionResult } from "@/lib/validation/admin";

/**
 * The admin write layer for registered accounts.
 *
 * Every action follows the same three steps:
 *
 *   1. `requireAdminAction()` — refuse the write without an admin session.
 *   2. Validate the input.
 *   3. Mutate → invalidate the cache → report the result.
 *
 * The authorization check is repeated in every action on purpose: a Server
 * Action is a public HTTP endpoint that can be invoked directly, so the
 * layout's check alone would not protect the data.
 */

/** The tiers the desktop application understands. */
const TIERS: readonly Tier[] = ["FREE", "BASIC", "PRO"];

/** Re-render the account table after a change. */
function refresh(): void {
  revalidatePath("/admin/users");
}

/**
 * Change the tier of an account for the desktop application.
 *
 * `expiresAt` is `null` for an entitlement that never expires. An account
 * without an entitlement row gets one created on the fly.
 */
export async function setUserTier(
  userId: string,
  tier: string,
  expiresAt: string | null,
): Promise<AdminActionResult> {
  await requireAdminAction();

  const normalised = normaliseTier(tier);
  if (!TIERS.includes(normalised)) {
    return { ok: false, message: `Unknown tier '${tier}'.` };
  }

  // An empty date means "never expires"; an invalid date is refused.
  let expiry: Date | null = null;
  if (expiresAt) {
    const parsed = new Date(expiresAt);
    if (Number.isNaN(parsed.getTime())) {
      return { ok: false, message: "The expiry date is not valid." };
    }
    expiry = parsed;
  }

  try {
    await prisma.appEntitlement.upsert({
      where: { userId_app: { userId, app: DESKTOP_APP_ID } },
      update: { tier: normalised, expiresAt: expiry },
      create: { userId, app: DESKTOP_APP_ID, tier: normalised, expiresAt: expiry },
    });
  } catch {
    return { ok: false, message: "The database is unavailable. Please try again." };
  }

  refresh();
  return { ok: true };
}

/**
 * Revoke every desktop token of an account.
 *
 * The desktop application reports `session_revoked` on its next entitlement
 * check, which signs it out.
 */
export async function revokeUserDesktopTokens(userId: string): Promise<AdminActionResult> {
  await requireAdminAction();

  try {
    await prisma.desktopToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  } catch {
    return { ok: false, message: "The database is unavailable. Please try again." };
  }

  refresh();
  return { ok: true };
}

/**
 * Ban or unban an account.
 *
 * A banned account cannot sign in — better-auth refuses the sign-in and the
 * OAuth callback.
 */
export async function setUserBanned(
  userId: string,
  banned: boolean,
  reason?: string,
): Promise<AdminActionResult> {
  const session = await requireAdminAction();

  // Guard against locking the administrator out of their own account.
  if (banned && session.user.id === userId) {
    return { ok: false, message: "You cannot ban your own account." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        banned,
        banReason: banned ? (reason?.trim() || "Banned by an administrator") : null,
        banExpires: null,
      },
    });
  } catch {
    return { ok: false, message: "The database is unavailable. Please try again." };
  }

  refresh();
  return { ok: true };
}

/**
 * Change the role of an account.
 *
 * `admin` grants access to `/admin`; `user` removes it.
 */
export async function setUserRole(userId: string, role: string): Promise<AdminActionResult> {
  const session = await requireAdminAction();

  if (role !== "admin" && role !== "user") {
    return { ok: false, message: `Unknown role '${role}'.` };
  }

  if (session.user.id === userId && role !== "admin") {
    return { ok: false, message: "You cannot remove your own administrator role." };
  }

  try {
    await prisma.user.update({ where: { id: userId }, data: { role } });
  } catch {
    return { ok: false, message: "The database is unavailable. Please try again." };
  }

  refresh();
  return { ok: true };
}

/**
 * Set a new password for an account.
 *
 * Used when a user cannot sign in with Google any more and has no password.
 */
export async function setUserPassword(
  userId: string,
  password: string,
): Promise<AdminActionResult> {
  await requireAdminAction();

  if (password.length < 8) {
    return { ok: false, message: "The password must be at least 8 characters long." };
  }

  try {
    // better-auth hashes the password and links a `credential` account, so
    // the user can sign in with e-mail + password from then on.
    await getAuth().api.setUserPassword({
      body: { newPassword: password, userId },
      headers: await headers(),
    });
  } catch {
    return { ok: false, message: "The password could not be changed. Please try again." };
  }

  refresh();
  return { ok: true };
}

/**
 * Delete an account and everything that belongs to it.
 */
export async function deleteUser(userId: string): Promise<AdminActionResult> {
  const session = await requireAdminAction();

  if (session.user.id === userId) {
    return { ok: false, message: "You cannot delete your own account." };
  }

  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch {
    return { ok: false, message: "The database is unavailable. Please try again." };
  }

  refresh();
  return { ok: true };
}
