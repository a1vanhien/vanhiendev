import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AdminNav, AdminBrand } from "@/components/admin/admin-nav";
import { AdminTopBar } from "@/components/admin/admin-top-bar";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { requireAdmin } from "@/lib/auth-guards";
import { getSiteSettings } from "@/lib/queries/settings";
import { themeScript } from "@/lib/theme-script";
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
    default: "Admin · Developer Portfolio",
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

  const settings = await getSiteSettings();
  const siteName = settings?.siteName ?? "Developer Portfolio";
  const siteUrl = settings?.siteUrl ?? "http://localhost:3000";

  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <ThemeProvider>
          <div className="flex min-h-dvh flex-col lg:flex-row">
            {/* Sidebar */}
            <aside className="border-b border-border bg-surface/40 lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
              <div className="flex flex-col gap-6 p-4 lg:sticky lg:top-0">
                <AdminBrand siteName={siteName} />
                <AdminNav />
                <p className="mt-auto hidden pt-6 text-xs text-fg-subtle lg:block">
                  Signed in as <span className="text-fg-muted">{session.user.email}</span>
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
        </ThemeProvider>
      </body>
    </html>
  );
}
