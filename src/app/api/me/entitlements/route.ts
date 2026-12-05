import { NextResponse } from "next/server";
import { DESKTOP_APP_ID, verifyDesktopToken } from "@/lib/desktop";

/**
 * The entitlements endpoint.
 *
 * The desktop client calls this on start-up and before every render:
 *
 *   GET /api/me/entitlements?app=hien-monitor
 *   Authorization: Bearer <jwt>
 *
 * On success it answers:
 *
 *   { "app": "hien-monitor", "tier": "BASIC", "expiresAt": null, "email": "…" }
 *
 * On failure it answers `401` with an `error` field. The client maps the
 * error onto its own session states:
 *
 *   - `SESSION_REVOKED` — the token was revoked (signed out elsewhere).
 *   - `SESSION_REQUIRED` — the token expired or is unknown; sign in again.
 *   - `Unauthorized`     — anything else.
 */

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const app = url.searchParams.get("app") ?? DESKTOP_APP_ID;

  if (app !== DESKTOP_APP_ID) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const header = request.headers.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;

  const result = await verifyDesktopToken(bearer, app);

  if (result.kind === "ok") {
    return NextResponse.json(
      {
        app,
        tier: result.tier,
        expiresAt: result.expiresAt ? result.expiresAt.toISOString() : null,
        email: result.claims.email,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  const error =
    result.kind === "session_revoked"
      ? "SESSION_REVOKED"
      : result.kind === "session_required"
        ? "SESSION_REQUIRED"
        : "Unauthorized";

  return NextResponse.json({ error }, { status: 401, headers: { "Cache-Control": "no-store" } });
}
