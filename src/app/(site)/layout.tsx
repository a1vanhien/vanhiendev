import "server-only";

import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { getSiteSettings } from "@/lib/queries/settings";
import { getProfile } from "@/lib/queries/profile";
import { NAV_LINKS } from "@/config/navigation";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Both queries are cache-tagged and revalidated by the admin mutations.
  const [settings, profile] = await Promise.all([
    getSiteSettings(),
    getProfile(),
  ]);

  const siteName = settings?.siteName ?? "Developer Portfolio";

  const socials = [
    profile?.githubUrl
      ? { label: "GitHub", href: profile.githubUrl, icon: "github" as const }
      : null,
    profile?.linkedinUrl
      ? { label: "LinkedIn", href: profile.linkedinUrl, icon: "linkedin" as const }
      : null,
    profile?.email
      ? { label: "Email", href: `mailto:${profile.email}`, icon: "email" as const }
      : null,
  ].filter((link): link is NonNullable<typeof link> => link !== null);

  return (
    <ThemeProvider>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          Skip to content
        </a>

        <Navbar links={NAV_LINKS} siteName={siteName} />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer siteName={siteName} links={NAV_LINKS} socials={socials} />
      </div>
    </ThemeProvider>
  );
}
