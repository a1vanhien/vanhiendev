import "server-only";

import { Footer } from "@/components/layout/footer";
import { LocaleProvider } from "@/components/layout/locale-provider";
import { Navbar } from "@/components/layout/navbar";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { getNavLinks } from "@/config/navigation";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { getSiteSettings } from "@/lib/queries/settings";

export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Both queries are cache-tagged and revalidated by the admin mutations.
  const [settings, profile, dict] = await Promise.all([
    getSiteSettings(),
    getProfile(),
    getDictionary(),
  ]);

  const siteName = settings?.siteName ?? "Developer Portfolio";
  const links = getNavLinks(dict, dict.locale);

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
      <LocaleProvider dict={dict}>
        <div className="flex min-h-dvh flex-col">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
          >
            {dict.common.skipToContent}
          </a>

          <Navbar
            links={links}
            siteName={siteName}
            locale={dict.locale}
            labels={{
              nav: dict.nav.label,
              openMenu: dict.common.openMenu,
              closeMenu: dict.common.closeMenu,
              changeLanguage: dict.common.changeLanguage,
              switchToLightTheme: dict.common.switchToLightTheme,
              switchToDarkTheme: dict.common.switchToDarkTheme,
            }}
          />

          <main id="main-content" className="flex-1">
            {children}
          </main>

          <Footer
            siteName={siteName}
            links={links}
            socials={socials}
            labels={{
              tagline: dict.footer.tagline,
              label: dict.footer.label,
            }}
          />
        </div>
      </LocaleProvider>
    </ThemeProvider>
  );
}
