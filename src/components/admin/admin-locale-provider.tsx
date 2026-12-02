"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Locale } from "@/config/i18n";
import type { AdminDictionary } from "@/lib/i18n/admin-dictionary";

/**
 * Client-side access to the admin dictionary.
 *
 * The admin pages are Server Components and read the dictionary directly with
 * `getAdminDictionary()`. The client components — the editors, the top bar,
 * the nav — read it through this context instead, so they never have to
 * thread a dozen labels through props.
 */
const AdminLocaleContext = createContext<AdminDictionary | null>(null);

export function AdminLocaleProvider({
  dict,
  children,
}: {
  dict: AdminDictionary;
  children: ReactNode;
}) {
  return <AdminLocaleContext.Provider value={dict}>{children}</AdminLocaleContext.Provider>;
}

export function useAdminDictionary(): AdminDictionary {
  const dict = useContext(AdminLocaleContext);

  if (!dict) {
    throw new Error("useAdminDictionary must be used within an AdminLocaleProvider");
  }

  return dict;
}

/** The active admin locale. */
export function useAdminLocale(): Locale {
  return useAdminDictionary().locale;
}

/**
 * The admin dictionary, or `null` when there is no provider.
 *
 * Used by the error boundary, which Next.js can render outside the provider
 * when the layout itself failed.
 */
export function useOptionalAdminDictionary(): AdminDictionary | null {
  return useContext(AdminLocaleContext);
}
