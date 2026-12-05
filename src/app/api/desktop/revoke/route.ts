import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { revokeDesktopTokens } from "@/lib/desktop";

/**
 * Revoke the desktop tokens of the signed-in user.
 *
 * Called from the account page: signing out on the website immediately
 * invalidates every desktop app session of that user, which the app reports
 * as "signed out on another machine".
 */

export const dynamic = "force-dynamic";

export async function POST(request: Request): Promise<NextResponse> {
  const session = await getAuth().api.getSession({ headers: request.headers });

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const revoked = await revokeDesktopTokens(session.user.id);

  return NextResponse.json({ ok: true, revoked });
}
