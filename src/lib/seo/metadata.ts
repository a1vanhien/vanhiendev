import type { Metadata } from "next";

import type { Locale } from "@/config/i18n";
import { SITE_NAME } from "@/config/site";

/**
 * Shared metadata helpers for the public pages.
 *
 * WHY THIS EXISTS
 * ---------------
 * Next.js does **not** deep-merge the `openGraph` object across the route
 * hierarchy: a page that sets `openGraph` replaces the layout's `openGraph`
 * entirely. Defining `openGraph` in every page therefore loses the
 * `og:locale` and `og:site_name` tags unless they are repeated each time.
 *
 * These helpers build the complete `openGraph` object for a page, so no tag
 * is ever accidentally dropped.
 */

export interface PageMetadataOptions {
  locale: Locale;
  /** The path of the page, without the site URL — e.g. `/vi/about`. */
  path: string;
  title: string;
  description: string;
  type?: "website" | "article";
  images?: string[];
}

/** The `og:locale` value — a BCP 47 tag with the region, e.g. `en_US`. */
export function openGraphLocale(locale: Locale): string {
  return locale === "vi" ? "vi_VN" : "en_US";
}

/**
 * Build a complete `openGraph` block for a page.
 */
export function buildOpenGraph({
  locale,
  path,
  title,
  description,
  type = "website",
  images = [],
}: PageMetadataOptions): NonNullable<Metadata["openGraph"]> {
  return {
    type,
    locale: openGraphLocale(locale),
    siteName: SITE_NAME,
    title,
    description,
    url: path,
    ...(images.length > 0 ? { images } : {}),
  };
}
