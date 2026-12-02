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
    <footer className="mt-24 border-t border-border bg-surface/40">
      <Container size="lg">
        <div className="flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-3">
            <p className="font-semibold tracking-tight">{siteName}</p>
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

        <div className="border-t border-border py-6">
          <p className="text-xs text-fg-subtle">{copyrightText}</p>
        </div>
      </Container>
    </footer>
  );
}
