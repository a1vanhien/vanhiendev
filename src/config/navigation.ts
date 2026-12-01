/**
 * Static navigation configuration.
 *
 * This is application chrome (not business content), so it lives in code
 * rather than the database.
 *
 * Labels are dictionary keys — they are resolved to a translated string by
 * `getNavLinks`, which keeps the router structure locale-independent.
 */
export const NAV_LINK_KEYS = [
  { key: "home", href: "/" },
  { key: "about", href: "/about" },
  { key: "projects", href: "/projects" },
  { key: "experience", href: "/experience" },
  { key: "blog", href: "/blog" },
  { key: "contact", href: "/contact" },
] as const;

export type NavLinkKey = (typeof NAV_LINK_KEYS)[number]["key"];
export type NavLink = { label: string; href: string };

/**
 * Build the navigation links for a locale.
 *
 * @param dict - The dictionary for the active locale.
 * @param locale - The active locale, used to prefix the hrefs.
 */
export function getNavLinks(dict: { nav: Record<string, string> }, locale: string): NavLink[] {
  return NAV_LINK_KEYS.map((link) => ({
    label: dict.nav[link.key] ?? link.key,
    href: `/${locale}${link.href === "/" ? "" : link.href}`,
  }));
}
