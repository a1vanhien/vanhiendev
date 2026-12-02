import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { defaultLocale, locales, resolveLocale } from "@/config/i18n";

/**
 * Edge gate.
 *
 * TWO RESPONSIBILITIES
 * --------------------
 * 1. **Locale routing.** Every public page lives under a locale prefix
 *    (`/en/...`, `/vi/...`). This proxy adds that prefix when it is missing,
 *    choosing the locale from:
 *
 *      1. The `NEXT_LOCALE` cookie (set when the visitor picks a language).
 *      2. The `Accept-Language` header.
 *      3. The default locale.
 *
 *    A path that already carries a locale prefix is left untouched, so the
 *    switcher and ordinary navigation work normally.
 *
 *  2. **Admin gate.** A request to `/admin/*` without a better-auth session
 *    cookie is redirected to `/login` before any render work happens.
 *
 *    This is only the CHEAP first pass. The authoritative checks are the
 *    layout gate (`src/app/admin/layout.tsx`) and the action gate
 *    (`requireAdminAction` in every Server Action) — a Server Action is a
 *    public HTTP endpoint that can be invoked directly, so the proxy alone
 *    would never be enough.
 */

/** Paths that must never be locale-prefixed. */
function isInfrastructurePath(pathname: string): boolean {
  return (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" ||
    // Any path with a file extension is a static asset (icons, images, …).
    pathname.includes(".")
  );
}

/** The admin area and the login page are never locale-prefixed. */
function isUnlocalizedPath(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  );
}

/**
 * The better-auth session cookie names.
 *
 * better-auth prefixes the cookie with `__Secure-` when the app is served
 * over HTTPS (the `useSecureCookies` option), and drops the prefix over plain
 * HTTP. Both spellings have to be checked, otherwise the admin gate would
 * redirect every request on a production (HTTPS) deployment.
 */
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
] as const;

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) => request.cookies.has(name));
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // --- 1. Admin gate ------------------------------------------------------
  // The session cookie is HTTP-only, so it cannot be read from JavaScript.
  // Its mere presence is not proof of a valid session — that is what the
  // layout and action gates are for.
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!hasSessionCookie(request)) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = `?next=${encodeURIComponent(pathname)}`;
      return NextResponse.redirect(url);
    }

    return NextResponse.next();
  }

  // --- 2. Locale routing --------------------------------------------------
  // Already prefixed with a supported locale → nothing to do.
  const firstSegment = pathname.split("/")[1];
  if (locales.includes(firstSegment as (typeof locales)[number])) {
    return NextResponse.next();
  }

  // Paths that must never be prefixed: Next.js internals, API routes and
  // files with an extension (robots.txt, sitemap.xml, images, ...).
  if (isInfrastructurePath(pathname)) {
    return NextResponse.next();
  }

  // The login page and the admin area keep their own, locale-free URLs.
  if (isUnlocalizedPath(pathname)) {
    return NextResponse.next();
  }

  const cookieLocale = request.cookies.get("NEXT_LOCALE")?.value;
  const acceptLanguage = request.headers.get("accept-language");

  const locale = resolveLocale(cookieLocale ?? acceptLanguage ?? defaultLocale);

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    /*
     * Match everything except Next.js internals and static files with an
     * extension. The proxy itself also guards against these paths, so the
     * matcher is a fast first-pass filter rather than the only defence.
     */
    "/((?!_next/static|_next/image|api|favicon.ico|.*\\..*).*)",
  ],
};
