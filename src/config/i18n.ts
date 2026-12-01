/**
 * Internationalisation configuration.
 *
 * The site is served under a locale prefix (`/en/...`, `/vi/...`). The locale
 * is a **root parameter** of the app directory, so any Server Component can
 * read it with `next/root-params` without prop drilling.
 *
 * This module is framework-agnostic and safe to import from Client
 * Components (it holds no server-only code).
 */

export const locales = ["en", "vi"] as const;

export type Locale = (typeof locales)[number];

/** The locale used when the visitor's preference cannot be determined. */
export const defaultLocale: Locale = "en";

/** Human-readable names, shown in the language switcher. */
export const localeLabels: Record<Locale, string> = {
  en: "English",
  vi: "Tiếng Việt",
};

/** The BCP 47 tag written to `<html lang>`. */
export const localeHtmlLang: Record<Locale, string> = {
  en: "en",
  vi: "vi",
};

/** Type guard: is this string a supported locale? */
export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? "");
}

/**
 * Parse a locale from a raw string, falling back to the default.
 *
 * Accepts regional variants (`vi-VN`, `en-US`) and resolves them to the
 * closest supported base language.
 */
export function resolveLocale(value: string | undefined | null): Locale {
  if (!value) return defaultLocale;

  const normalised = value.toLowerCase().split(/[-_]/)[0];
  return isLocale(normalised) ? normalised : defaultLocale;
}

/**
 * Prefix a path with a locale.
 *
 * @example localizePath("/projects", "vi") → "/vi/projects"
 */
export function localizePath(path: string, locale: Locale): string {
  const normalised = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${normalised}`;
}

/**
 * Replace the locale segment of a path.
 *
 * Used by the language switcher to move between locales while staying on the
 * same page.
 *
 * @example switchLocalePath("/vi/projects", "en") → "/en/projects"
 */
export function switchLocalePath(pathname: string, locale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];

  if (first && isLocale(first)) {
    segments[0] = locale;
  } else {
    segments.unshift(locale);
  }

  return `/${segments.join("/")}`;
}
