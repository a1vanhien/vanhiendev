import "server-only";

import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";
import { DEFAULT_TIER, DESKTOP_APP_ID, normaliseTier, type Tier } from "@/lib/desktop";

/**
 * The admin read layer for registered accounts.
 *
 * These queries are deliberately **not** cached: the administrator must see
 * the current state of the database, and a stale list is worse than a
 * slightly slower one.
 *
 * The data comes from the better-auth `user` table plus the two tables this
 * project added for the desktop application:
 *
 *  - `app_entitlement` — the tier (FREE / BASIC / PRO) and its expiry.
 *  - `desktop_token`   — the tokens handed to the desktop application.
 */

/** A registered account, as shown in the admin table. */
export interface AdminUserRow {
  id: string;
  email: string;
  name: string;
  /** The better-auth role: `user` or `admin`. */
  role: string;
  emailVerified: boolean;
  banned: boolean;
  banReason: string | null;
  createdAt: Date;
  /** The tier for the desktop application. */
  tier: Tier;
  /**
   * Whether the entitlement row actually exists.
   *
   * A missing row means "never seen before" — the default tier is granted on
   * the first sign-in, so the admin panel shows the default tier but marks
   * the account as "not configured yet".
   */
  tierConfigured: boolean;
  /** When the entitlement expires — `null` means "never". */
  tierExpiresAt: Date | null;
  /** How many desktop tokens are currently valid. */
  activeDesktopTokens: number;
  /** The providers linked to the account (google, credential, …). */
  providers: string[];
}

/**
 * Every registered account, newest first.
 *
 * `search` filters on the e-mail address and the display name.
 */
export async function getAdminUsers(search?: string): Promise<AdminUserRow[]> {
  try {
    const term = search?.trim().toLowerCase();

    const users = await prisma.user.findMany({
      where: term
        ? {
            OR: [
              { email: { contains: term } },
              { name: { contains: term } },
            ],
          }
        : undefined,
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        emailVerified: true,
        banned: true,
        banReason: true,
        createdAt: true,
        banExpires: true,
        accounts: { select: { providerId: true } },
        entitlements: {
          where: { app: DESKTOP_APP_ID },
          select: { tier: true, expiresAt: true },
          take: 1,
        },
        _count: {
          select: {
            desktopTokens: {
              where: { revokedAt: null, expiresAt: { gt: new Date() } },
            },
          },
        },
      },
    });

    return users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role ?? "user",
      emailVerified: user.emailVerified,
      banned: user.banned ?? false,
      banReason: user.banReason,
      createdAt: user.createdAt,
      tier: normaliseTier(user.entitlements[0]?.tier ?? DEFAULT_TIER),
      tierConfigured: user.entitlements.length > 0,
      tierExpiresAt: user.entitlements[0]?.expiresAt ?? null,
      activeDesktopTokens: user._count.desktopTokens,
      providers: [...new Set(user.accounts.map((account) => account.providerId))],
    }));
  } catch (error) {
    logDatabaseUnavailable("admin users", error);
    return [];
  }
}

/** The number of registered accounts. */
export async function getAdminUserCount(): Promise<number> {
  try {
    return await prisma.user.count();
  } catch (error) {
    logDatabaseUnavailable("admin user count", error);
    return 0;
  }
}

/** A single desktop token of a user — shown in the detail panel. */
export interface AdminDesktopTokenRow {
  id: string;
  app: string;
  createdAt: Date;
  expiresAt: Date;
  revokedAt: Date | null;
}

/** The desktop tokens of one user, newest first. */
export async function getAdminDesktopTokens(userId: string): Promise<AdminDesktopTokenRow[]> {
  try {
    return await prisma.desktopToken.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: { id: true, app: true, createdAt: true, expiresAt: true, revokedAt: true },
    });
  } catch (error) {
    logDatabaseUnavailable("admin desktop tokens", error);
    return [];
  }
}
