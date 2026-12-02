"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Container } from "@/components/layout/container";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { cn } from "@/lib/utils/cn";
import type { Locale } from "@/config/i18n";

export interface NavLink {
  label: string;
  href: string;
}

export interface NavbarProps {
  links: readonly NavLink[];
  siteName: string;
  /** The active locale, used by the language switcher. */
  locale: Locale;
  /** Rendered on the right, before the theme toggle (e.g. a CTA). */
  actions?: React.ReactNode;
  /** Accessible labels for the chrome, already translated. */
  labels?: {
    nav?: string;
    openMenu?: string;
    closeMenu?: string;
    changeLanguage?: string;
    switchToLightTheme?: string;
    switchToDarkTheme?: string;
  };
}

export function Navbar({ links, siteName, locale, actions, labels }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Close the mobile drawer whenever the route changes. Deriving the key from
  // the pathname remounts the drawer subtree, so no setState-in-effect is
  // needed.
  const drawerKey = pathname;

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    const onScroll = (): void => setIsScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string): boolean =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors",
        isScrolled
          ? "border-border bg-bg/80 backdrop-blur-md"
          : "border-transparent bg-bg",
      )}
    >
      <Container size="lg">
        <nav className="flex h-16 items-center justify-between gap-4" aria-label={labels?.nav ?? "Main"}>
          <Link
            href={`/${locale}`}
            className="group inline-flex items-center gap-2 rounded font-semibold tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              aria-hidden="true"
              className="accent-gradient size-2.5 rounded-full transition-transform group-hover:scale-125"
            />
            {siteName}
          </Link>

          {/* Desktop navigation */}
          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "relative rounded-pill px-3 py-2 text-sm transition-colors",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    isActive(link.href) ? "text-fg" : "text-fg-muted hover:text-fg",
                  )}
                >
                  {link.label}
                  {isActive(link.href) ? (
                    <span className="accent-gradient absolute inset-x-3 -bottom-px h-0.5 rounded-full" />
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            {actions}
            <LanguageSwitcher locale={locale} label={labels?.changeLanguage} />
            <ThemeToggle
              lightLabel={labels?.switchToLightTheme}
              darkLabel={labels?.switchToDarkTheme}
            />

            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              className="inline-flex size-9 items-center justify-center rounded-pill border border-border bg-surface text-fg md:hidden"
              aria-expanded={isOpen}
              aria-controls="mobile-nav"
              aria-label={isOpen ? (labels?.closeMenu ?? "Close menu") : (labels?.openMenu ?? "Open menu")}
            >
              {isOpen ? (
                <X className="size-4" aria-hidden="true" />
              ) : (
                <Menu className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>
      </Container>

      {/* Mobile drawer */}
      {isOpen ? (
        <div id="mobile-nav" key={drawerKey} className="border-t border-border bg-bg md:hidden">
          <Container size="lg">
            <ul className="flex flex-col py-4">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-3 text-base transition-colors",
                      isActive(link.href)
                        ? "bg-surface-raised text-fg"
                        : "text-fg-muted hover:bg-surface hover:text-fg",                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </div>
      ) : null}
    </header>
  );
}
