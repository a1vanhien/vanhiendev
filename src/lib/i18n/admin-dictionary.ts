import "server-only";

import { cookies } from "next/headers";
import { defaultLocale, isLocale, type Locale } from "@/config/i18n";
import en from "@/dictionaries/en.json";
import vi from "@/dictionaries/vi.json";

/**
 * The admin dictionary loader.
 *
 * The admin area lives **outside** the `[lang]` route tree, so the locale
 * cannot be read from the router. Instead it is resolved from the
 * `NEXT_LOCALE` cookie — the same cookie the public language switcher writes.
 * That way one toggle switches the whole site, admin included.
 *
 * Only the `admin` slice is exposed: the admin UI never needs the public
 * strings, and shipping them would bloat the admin bundle.
 */
export type AdminDictionaryStrings = typeof en.admin;

export type AdminDictionary = AdminDictionaryStrings & { locale: Locale };

const adminDictionaries: Record<Locale, AdminDictionaryStrings> = {
  en: en.admin,
  vi: vi.admin,
};

/**
 * The admin locale, resolved from the `NEXT_LOCALE` cookie.
 *
 * Falls back to the default locale when the cookie is missing or holds an
 * unsupported value.
 */
export async function getAdminLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get("NEXT_LOCALE")?.value;

  if (!value) return defaultLocale;
  return isLocale(value) ? value : defaultLocale;
}

/** The admin dictionary for the active locale. */
export async function getAdminDictionary(): Promise<AdminDictionary> {
  const locale = await getAdminLocale();
  return { ...adminDictionaries[locale], locale };
}
