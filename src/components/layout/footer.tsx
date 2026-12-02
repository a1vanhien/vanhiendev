import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SocialLinks, type SocialLink } from "@/components/shared/social-links";

export interface FooterProps {
  siteName: string;
  links: readonly { label: string; href: string }[];
  socials: readonly SocialLink[];
  copyright?: string;
  /** Translated chrome strings. */
  labels?: {
    tagline?: string;
    label?: string;
    /** The copyright template — `{year}` and `{siteName}` are replaced. */
    copyright?: string;
  };
}

/**
 * The site footer.
 *
 * The copyright line comes from the dictionary, so it is translated — the
 * `{year}` and `{siteName}` placeholders are replaced with the real values.
 *
 * A soft accent gradient bleeds in from the bottom of the footer, so the
 * page ends on a tinted surface rather than a hard edge.
 */
export function Footer({ siteName, links, socials, copyright, labels }: FooterProps) {
  const year = new Date().getFullYear();

  const copyrightText =
    copyright ??
    (labels?.copyright ?? "© {year} {siteName}. All rights reserved.").replace(
      /\{year\}/g,
      String(year),
    ).replace(/\{siteName\}/g, siteName);

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-border bg-surface/40">
      {/* Accent gradient bleeding up from the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 [background-image:radial-gradient(ellipse_70%_100%_at_50%_100%,var(--color-accent-soft),transparent_70%)]"
      />

      <Container size="lg">
        <div className="relative flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-3">
            <p className="flex items-center gap-2 font-semibold tracking-tight">
              <span
                aria-hidden="true"
                className="accent-gradient size-2.5 rounded-full"
              />
              {siteName}
            </p>
            <p className="max-w-sm text-sm text-fg-muted">
              {labels?.tagline ?? "Designed and built with Next.js, TypeScript and Tailwind CSS."}
            </p>
            <SocialLinks links={socials} size="sm" />
          </div>

          <nav aria-label={labels?.label ?? "Footer"}>
            <ul className="grid grid-cols-2 gap-x-12 gap-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="relative border-t border-border py-6">
          <p className="text-xs text-fg-subtle">{copyrightText}</p>
        </div>
      </Container>
    </footer>
  );
}
