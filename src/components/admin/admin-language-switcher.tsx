"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { localeLabels, locales, type Locale } from "@/config/i18n";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { cn } from "@/lib/utils/cn";

/**
 * The admin language switcher.
 *
 * The admin area has no locale prefix, so switching the language is simply a
 * cookie write: the `NEXT_LOCALE` cookie drives the admin dictionary on the
 * next server render, and the proxy uses the same cookie to route the public
 * site. One toggle therefore switches the whole site, admin included.
 */
export function AdminLanguageSwitcher({ locale }: { locale: Locale }) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div className="inline-flex items-center rounded-pill border border-border bg-surface">
      <span
        aria-hidden="true"
        className="inline-flex size-9 items-center justify-center text-fg-muted"
      >
        <Languages className="size-4" />
      </span>

      <ul className="flex items-center" aria-label={dict.topBar.language}>
        {locales.map((option) => {
          const isActive = option === locale;

          return (
            <li key={option}>
              <button
                type="button"
                lang={option}
                aria-current={isActive ? "true" : undefined}
                onClick={() => {
                  if (option === locale) return;

                  // Persist the choice — the admin dictionary and the public
                  // locale redirect both read this cookie.
                  document.cookie = `NEXT_LOCALE=${option}; path=/; max-age=31536000; samesite=lax`;

                  startTransition(() => {
                    router.refresh();
                  });
                }}
                className={cn(
                  "inline-flex h-9 items-center rounded-pill px-3 text-xs font-medium transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  isActive ? "bg-accent-soft text-accent" : "text-fg-muted hover:text-fg",
                  isPending && "opacity-70",
                )}
              >
                {localeLabels[option]}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
