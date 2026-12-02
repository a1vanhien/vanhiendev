import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AdminNav, AdminBrand } from "@/components/admin/admin-nav";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { AdminLocaleProvider } from "@/components/admin/admin-locale-provider";
import { RootHeadContent } from "@/components/layout/root-head";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { requireAdmin } from "@/lib/auth-guards";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { accentStyle } from "@/lib/accent-style";
import { getSiteSettings } from "@/lib/queries/settings";
import { resolveSiteName } from "@/lib/utils/site-name";
import "../globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Admin · Văn Hiến",
    template: "%s · Admin",
  },
  robots: { index: false, follow: false },
};

/**
 * The admin layout — the authoritative page-level gate.
 *
 * `requireAdmin` reads the session server-side and redirects to `/login` when
 * there is no admin session. Because this is a Server Component, the check
 * runs on every request — a client-side navigation cannot skip it.
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const session = await requireAdmin();

  if (!session) {
    // `requireAdmin` redirects when there is no admin session — this is only
    // here to satisfy the type checker.
    return null;
  }

  const [settings, dict] = await Promise.all([getSiteSettings(), getAdminDictionary()]);
  const siteName = resolveSiteName({ siteName: settings?.siteName });
  const siteUrl = settings?.siteUrl ?? "http://localhost:3000";

  return (
    <html
      lang={dict.locale}
      translate="no"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      style={accentStyle(settings?.accentColor)}
    >
      <head>
        <RootHeadContent notranslate />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <ThemeProvider>
          <AdminLocaleProvider dict={dict}>
            <div className="flex min-h-dvh flex-col lg:flex-row">
              {/* Sidebar */}
              <aside className="border-b border-border bg-surface/40 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
                <div className="flex flex-col gap-6 p-4 lg:sticky lg:top-0">
                  <AdminBrand siteName={siteName} />
                  <AdminNav />
                  <p className="mt-auto hidden pt-6 text-xs text-fg-subtle lg:block">
                    <span>{dict.topBar.signedInAs} </span>
                    <span className="text-fg-muted">{session.user.email}</span>
                  </p>
                </div>
              </aside>

              {/* Content */}
              <div className="flex min-w-0 flex-1 flex-col">
                <AdminTopBar email={session.user.email} name={session.user.name} siteUrl={siteUrl} />

                <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
                  <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">{children}</div>
                </main>
              </div>
            </div>
          </AdminLocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
