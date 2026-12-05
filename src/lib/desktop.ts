import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/db";
import { getServerEnv } from "@/lib/env";

/**
 * Desktop application integration (Hien-monitor).
 *
 * The desktop client is an Electron app. It cannot keep a better-auth
 * session cookie in a browser context, so the sign-in hand-off works like
 * this:
 *
 *   1. The app opens `<hub>/api/desktop/auth?state=<uuid>&scheme=<scheme>` in
 *      the user's default browser.
 *   2. The user signs in (Google OAuth or e-mail + password). better-auth sets
 *      the session cookie in the browser.
 *   3. The browser is redirected to `<hub>/api/desktop/callback`, which reads
 *      the session cookie, mints a short-lived JWT and stores its `jti` in the
 *      `desktop_token` table.
 *   4. The server responds with a `302` to `<scheme>://auth?token=<jwt>&state=<uuid>`.
 *      The operating system hands that URL to the running desktop app.
 *   5. The app stores the JWT (encrypted with Electron's `safeStorage`) and
 *      sends it as `Authorization: Bearer <jwt>` on every entitlements
 *      request.
 *
 * Because the server keeps the `jti` of every issued token, a token can be
 * revoked immediately — signing out on the website invalidates the desktop
 * app at once, which is what the client reports as `session_revoked`.
 */

/** The application identifier used in the `?app=` query parameter. */
export const DESKTOP_APP_ID = getServerEnv({ strict: false }).DESKTOP_APP_ID;

/** The custom URL scheme the desktop app registers with the OS. */
export const DESKTOP_SCHEME = getServerEnv({ strict: false }).DESKTOP_SCHEME;

/** The tier granted to a freshly registered account. */
export const DEFAULT_TIER = "BASIC";

/** The tiers the desktop client understands. */
export const KNOWN_TIERS = ["FREE", "BASIC", "PRO"] as const;

export type Tier = (typeof KNOWN_TIERS)[number];

/** The claims carried by a desktop access token. */
export interface DesktopTokenClaims {
  /** The user id. */
  sub: string;
  /** The e-mail address — the desktop app shows it in the account screen. */
  email: string;
  /** The display name. */
  name: string;
  /** The application the token was issued for. */
  app: string;
  /** The tier the user currently has for that application. */
  tier: Tier;
  /** The unique token id (the `jti` claim). */
  jti: string;
  /** Expiry, in seconds since the epoch. */
  exp: number;
}

/** Why a token was rejected. The desktop app maps these onto its own states. */
export type TokenFailure =
  | "unauthorized"
  | "session_required"
  | "session_revoked"
  | "network";

function secretKey(): Uint8Array {
  const env = getServerEnv();
  return new TextEncoder().encode(env.BETTER_AUTH_SECRET);
}

/**
 * Make sure the user has an entitlement row for the desktop application.
 *
 * A missing row means "never seen before" — the default tier is granted. An
 * existing row is left untouched, so an administrator can downgrade a user
 * to FREE or set an expiry date.
 */
export async function ensureEntitlement(
  userId: string,
  app: string = DESKTOP_APP_ID,
): Promise<{ tier: Tier; expiresAt: Date | null }> {
  const existing = await prisma.appEntitlement.findUnique({
    where: { userId_app: { userId, app } },
    select: { tier: true, expiresAt: true },
  });

  if (existing) {
    const tier = normaliseTier(existing.tier);
    return { tier, expiresAt: existing.expiresAt };
  }

  const created = await prisma.appEntitlement.create({
    data: { userId, app, tier: DEFAULT_TIER, expiresAt: null },
    select: { tier: true, expiresAt: true },
  });

  return { tier: normaliseTier(created.tier), expiresAt: created.expiresAt };
}

/** Coerce an arbitrary stored tier into one of the known tiers. */
export function normaliseTier(value: string | null | undefined): Tier {
  const upper = (value ?? "").toUpperCase();
  return (KNOWN_TIERS as readonly string[]).includes(upper) ? (upper as Tier) : "FREE";
}

/**
 * Issue a desktop access token.
 *
 * The JWT is signed with the better-auth secret, so the same secret can
 * verify it later without a database round-trip — the database is only
 * consulted to check that the token has not been revoked.
 */
export async function issueDesktopToken(params: {
  userId: string;
  email: string;
  name: string;
  app?: string;
  state?: string | null;
}): Promise<{ token: string; tokenId: string; expiresAt: Date }> {
  const env = getServerEnv();
  const app = params.app ?? DESKTOP_APP_ID;

  const entitlement = await ensureEntitlement(params.userId, app);

  const tokenId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + env.DESKTOP_TOKEN_TTL * 1000);

  await prisma.desktopToken.create({
    data: {
      tokenId,
      userId: params.userId,
      app,
      state: params.state ?? null,
      expiresAt,
    },
  });

  const token = await new SignJWT({
    email: params.email,
    name: params.name,
    app,
    tier: entitlement.tier,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(params.userId)
    .setJti(tokenId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(secretKey());

  return { token, tokenId, expiresAt };
}

/**
 * Verify a bearer token and check that it is still valid.
 *
 * The `kind` discriminant maps directly onto the error codes the desktop
 * client understands:
 *
 *  - `unauthorized`      → `401 {"error":"Unauthorized"}`
 *  - `session_required`  → `401 {"error":"SESSION_REQUIRED"}`
 *  - `session_revoked`   → `401 {"error":"SESSION_REVOKED"}`
 */
export async function verifyDesktopToken(
  bearer: string | null,
  app: string = DESKTOP_APP_ID,
): Promise<
  | { kind: "ok"; claims: DesktopTokenClaims; tier: Tier; expiresAt: Date | null }
  | { kind: Exclude<TokenFailure, "network"> }
> {
  if (!bearer) return { kind: "unauthorized" };

  let payload: { sub?: string; jti?: string; email?: string; name?: string; app?: string };
  try {
    const verified = await jwtVerify(bearer, secretKey(), { algorithms: ["HS256"] });
    payload = verified.payload as typeof payload;
  } catch {
    return { kind: "unauthorized" };
  }

  if (!payload.sub || !payload.jti) return { kind: "unauthorized" };
  if (payload.app && payload.app !== app) return { kind: "unauthorized" };

  const record = await prisma.desktopToken.findUnique({
    where: { tokenId: payload.jti },
    select: { userId: true, app: true, expiresAt: true, revokedAt: true },
  });

  // The token is unknown to the server — it was either never issued here or
  // the row was deleted. Either way the client has to sign in again.
  if (!record) return { kind: "session_required" };
  if (record.revokedAt) return { kind: "session_revoked" };
  if (record.expiresAt.getTime() <= Date.now()) return { kind: "session_required" };

  const entitlement = await prisma.appEntitlement.findUnique({
    where: { userId_app: { userId: record.userId, app } },
    select: { tier: true, expiresAt: true },
  });

  const tier = normaliseTier(entitlement?.tier);

  return {
    kind: "ok",
    claims: {
      sub: record.userId,
      email: payload.email ?? "",
      name: payload.name ?? "",
      app,
      tier,
      jti: payload.jti,
      exp: Math.floor(record.expiresAt.getTime() / 1000),
    },
    tier,
    expiresAt: entitlement?.expiresAt ?? null,
  };
}

/**
 * Revoke every desktop token of a user.
 *
 * Called when the user signs out on the website — the running desktop app
 * then reports `session_revoked` on its next entitlements check.
 */
export async function revokeDesktopTokens(userId: string): Promise<number> {
  const result = await prisma.desktopToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return result.count;
}

/**
 * Build the deep link the desktop app listens for.
 *
 * Only the configured scheme is ever used, so the function cannot be abused
 * to redirect a browser to an arbitrary protocol handler.
 */
export function desktopDeepLink(params: { token: string; state: string }): string {
  const scheme = DESKTOP_SCHEME;
  const query = new URLSearchParams({ token: params.token, state: params.state });
  return `${scheme}://auth?${query.toString()}`;
}

/**
 * Build the URL the browser is sent back to after the sign-in.
 *
 * It is an absolute URL on the site itself, because better-auth has to hand
 * the finished session over to a route that can read the session cookie.
 */
export function desktopCallbackUrl(state: string): string {
  const env = getServerEnv({ strict: false });
  const base = (env.NEXT_PUBLIC_SITE_URL || env.BETTER_AUTH_URL).replace(/\/+$/, "");
  return `${base}/api/desktop/callback?state=${encodeURIComponent(state)}`;
}
