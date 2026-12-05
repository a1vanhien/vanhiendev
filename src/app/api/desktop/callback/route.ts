import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { desktopDeepLink, issueDesktopToken } from "@/lib/desktop";

/**
 * The desktop sign-in callback.
 *
 * The browser arrives here after the user signed in (Google OAuth or e-mail
 * + password). The session cookie is read from the request headers, a
 * short-lived JWT is minted for the desktop application and the browser is
 * redirected to the deep link the app listens for:
 *
 *   hienmonitor://auth?token=<jwt>&state=<uuid>
 *
 * The `state` is the value the app generated, so the app can verify that the
 * token belongs to the sign-in attempt it started.
 */

export const dynamic = "force-dynamic";

const STATE_PATTERN = /^[A-Za-z0-9_-]{8,128}$/;

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const state = url.searchParams.get("state") ?? "";

  if (!STATE_PATTERN.test(state)) {
    return NextResponse.json({ error: "Missing or invalid state" }, { status: 400 });
  }

  const session = await getAuth().api.getSession({ headers: request.headers });

  if (!session?.user?.email) {
    // The session expired between the sign-in page and this callback.
    return NextResponse.redirect(
      `/api/desktop/auth?state=${encodeURIComponent(state)}&error=expired`,
    );
  }

  const issued = await issueDesktopToken({
    userId: session.user.id,
    email: session.user.email,
    name: session.user.name ?? session.user.email,
    state,
  });

  return NextResponse.redirect(desktopDeepLink({ token: issued.token, state }));
}
