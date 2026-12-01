/**
 * Dictionary loader.
 *
 * The locale is a **root parameter** (`app/[lang]`), so it can be read from
 * any Server Component with `next/root-params` — no prop drilling required.
 *
 * Dictionaries are plain JSON. They never enter the client bundle: every
 * consumer is a Server Component that renders the translated text.
 */

import { notFound } from "next/navigation";
import { lang } from "next/root-params";
import { defaultLocale, isLocale, type Locale } from "@/config/i18n";
import en from "@/dictionaries/en.json";
import vi from "@/dictionaries/vi.json";

/**
 * The dictionary shape.
 *
 * `en` is the source of truth: the English dictionary is imported eagerly so
 * that the type of every other locale is checked against it at compile time.
 */
export type DictionaryStrings = typeof en;

/** A dictionary, enriched with the locale it was loaded for. */
export type Dictionary = DictionaryStrings & { locale: Locale };

const dictionaries: Record<Locale, DictionaryStrings> = {
  en,
  vi,
};

/**
 * Get the dictionary for a specific locale.
 *
 * Throws for an unsupported locale — callers should use {@link getDictionary}
 * when the locale comes from the router.
 */
export function getDictionaryFor(locale: Locale): Dictionary {
  return { ...dictionaries[locale], locale };
}

/**
 * Get the dictionary for the current route's locale.
 *
 * Reads the root parameter, so it can be called from any Server Component.
 * Calling `notFound()` for an unsupported locale renders the 404 page.
 */
export async function getDictionary(): Promise<Dictionary> {
  const locale = await lang();

  if (!isLocale(locale)) {
    notFound();
  }

  return { ...dictionaries[locale], locale };
}

/**
 * Get the current locale, falling back to the default for unsupported values.
 *
 * Unlike {@link getDictionary} this never throws, so it is safe to use in
 * places that must not 404 (for example building absolute URLs).
 */
export async function getCurrentLocale(): Promise<Locale> {
  const locale = await lang();
  return isLocale(locale) ? locale : defaultLocale;
}
