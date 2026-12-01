"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTransition } from "react";
import { localeLabels, locales, switchLocalePath, type Locale } from "@/config/i18n";
import { cn } from "@/lib/utils/cn";

export interface LanguageSwitcherProps {
  /** The active locale. */
  locale: Locale;
  /** Accessible label for the list. */
  label?: string;
  className?: string;
}

/**
 * Switches between the available locales.
 *
 * The current page path is preserved — only the locale segment changes — so
 * switching the language never loses the visitor's place.
 *
 * The choice is persisted in the `NEXT_LOCALE` cookie, which the proxy uses
 * to redirect unprefixed URLs to the visitor's preferred locale.
 */
export function LanguageSwitcher({
  locale,
  label = "Change language",
  className,
}: LanguageSwitcherProps) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-pill border border-border bg-surface",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-9 items-center justify-center text-fg-muted"
      >
        <Languages className="size-4" />
      </span>

      <ul className="flex items-center" aria-label={label}>
        {locales.map((option) => {
          const isActive = option === locale;
          const href = switchLocalePath(pathname, option);

          return (
            <li key={option}>
              <Link
                href={href}
                hrefLang={option}
                lang={option}
                aria-current={isActive ? "true" : undefined}
                onClick={() => {
                  // Persist the choice so unprefixed URLs redirect correctly.
                  document.cookie = `NEXT_LOCALE=${option}; path=/; max-age=31536000; samesite=lax`;
                  startTransition(() => undefined);
                }}
                className={cn(
                  "inline-flex h-9 items-center rounded-pill px-3 text-xs font-medium transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  isActive ? "bg-accent-soft text-accent" : "text-fg-muted hover:text-fg",
                  isPending && "opacity-70",
                )}
              >
                {localeLabels[option]}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
