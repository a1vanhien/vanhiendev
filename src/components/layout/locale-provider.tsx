"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/config/i18n";
import type { Dictionary } from "@/lib/i18n/get-dictionary";

/**
 * Client-side access to the active locale and its dictionary.
 *
 * Server Components read the dictionary directly via `getDictionary()`. Client
 * Components — most importantly the error boundary, which Next.js renders
 * without any of our props — read it through this context.
 */
const LocaleContext = createContext<Dictionary | null>(null);

export function LocaleProvider({
  dict,
  children,
}: {
  dict: Dictionary;
  children: ReactNode;
}) {
  return <LocaleContext.Provider value={dict}>{children}</LocaleContext.Provider>;
}

export function useDictionary(): Dictionary {
  const dict = useContext(LocaleContext);

  if (!dict) {
    // The provider is always mounted by the site layout; this can only happen
    // if a client component is rendered outside of it.
    throw new Error("useDictionary must be used within a LocaleProvider");
  }

  return dict;
}

/** The active locale, resolved from the dictionary context. */
export function useLocale(): Locale {
  return useDictionary().locale;
}

