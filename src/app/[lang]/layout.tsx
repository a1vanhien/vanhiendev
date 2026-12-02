import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { lang } from "next/root-params";
import { defaultLocale, isLocale, localeHtmlLang, locales, type Locale } from "@/config/i18n";
import { SITE_NAME } from "@/config/site";
import { getDictionaryFor } from "@/lib/i18n/get-dictionary";
import { accentStyle } from "@/lib/accent-style";
import { getSiteSettings } from "@/lib/queries/settings";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { RootHeadContent } from "@/components/layout/root-head";
import { ThemeProvider } from "@/components/layout/theme-provider";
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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/**
 * Pre-render every locale at build time.
 *
 * The locale is a root parameter, so it must be enumerated for the static
 * generation of `/[lang]/...` routes to succeed.
 */
export function generateStaticParams(): { lang: Locale }[] {
  return locales.map((locale) => ({ lang: locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08090c" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
  colorScheme: "dark light",
};
/**
 * Blocking theme bootstrap.
 *
 * Runs BEFORE first paint so the correct theme is applied with no flash of the
 * wrong colours. Kept inline and dependency-free on purpose.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await lang();
  const htmlLang = localeHtmlLang[locale as Locale] ?? "en";

  // The accent palette comes from the database — it has to be resolved on the
  // server so the very first paint already uses the right colours.
  const settings = await getSiteSettings();

  return (
    <html
      lang={htmlLang}
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      style={accentStyle(settings?.accentColor)}
    >
      <head>
        <RootHeadContent />
      </head>
      <body className="min-h-dvh bg-bg text-fg antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

/**
 * Metadata is generated per locale so that each language has its own title
 * and description.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: localeParam } = await params;
  const locale: Locale = isLocale(localeParam) ? localeParam : defaultLocale;
  const dict = getDictionaryFor(locale);

  const title = SITE_NAME;
  const description = dict.meta.siteDescription;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${title}`,
    },
    description,
    applicationName: title,
    authors: [{ name: title }],
    creator: title,
    openGraph: buildOpenGraph({
      locale,
      path: `/${locale}`,
      title,
      description,
    }),
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        en: "/en",
        vi: "/vi",
      },
    },
  };
}
