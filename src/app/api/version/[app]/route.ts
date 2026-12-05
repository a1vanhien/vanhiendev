import { NextResponse } from "next/server";
import { DESKTOP_APP_ID } from "@/lib/desktop";

/**
 * The update-check endpoint.
 *
 * The desktop client asks whether a newer release exists:
 *
 *   GET /api/version/hien-monitor?current=1.5.7
 *
 * The answer mirrors the shape the client expects:
 *
 *   { "app", "name", "latest", "hasUpdate", "note", "downloadPage", "downloadUrl" }
 *
 * `latest` is compared with `current` by the client, so the two strings must
 * use the same format. A `404` means "this application has no releases yet",
 * which the client treats as "up to date".
 */

export const dynamic = "force-dynamic";

/** The released version of the desktop application. */
const LATEST_VERSION = "1.5.7";

/** The human-readable product name shown in the update dialog. */
const PRODUCT_NAME = "Hien-monitor";

export async function GET(
  request: Request,
  context: { params: Promise<{ app: string }> },
): Promise<NextResponse> {
  const { app } = await context.params;

  if (app !== DESKTOP_APP_ID) {
    return NextResponse.json({ error: `Unknown app '${app}'` }, { status: 404 });
  }

  const url = new URL(request.url);
  const current = url.searchParams.get("current") ?? "";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  const base = site.replace(/\/+$/, "");
  const downloadPage = `${base}/products/${DESKTOP_APP_ID}`;

  const hasUpdate = current !== "" && current !== LATEST_VERSION;

  return NextResponse.json(
    {
      app: DESKTOP_APP_ID,
      name: PRODUCT_NAME,
      latest: LATEST_VERSION,
      note: null,
      fileName: `Hien-monitor-Setup-${LATEST_VERSION}.exe`,
      releasedAt: null,
      hasUpdate,
      downloadPage,
      downloadUrl: `${base}/api/download/${DESKTOP_APP_ID}`,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
