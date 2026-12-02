/**
 * Formatting helpers for dates and other display values.
 * Kept free of React so they can be unit-tested and reused in RSC and
 * Server Actions alike.
 *
 * Every formatter accepts an optional `locale` so that dates and numbers are
 * rendered in the visitor's language (see `src/config/i18n.ts`).
 */

import { defaultLocale, type Locale } from "@/config/i18n";

const MONTH_YEAR_FORMAT: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }),
  vi: new Intl.DateTimeFormat("vi-VN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }),
};

const FULL_DATE_FORMAT: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
  vi: new Intl.DateTimeFormat("vi-VN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }),
};

/** The word used for an ongoing employment / current state. */
export const PRESENT_LABELS: Record<Locale, string> = {
  en: "Present",
  vi: "Hiện tại",
};

/**
 * A date value that may come from the database or from the cache layer.
 *
 * `unstable_cache` JSON-serialises its result, so a `Date` arrives as an
 * ISO string on a cache hit but as a real `Date` on a cache miss. Every
 * formatter therefore accepts both.
 */
export type DateInput = Date | string | null | undefined;

/**
 * Normalise a date input into a `Date`.
 *
 * @returns A `Date`, or `null` when the value is missing or unparseable.
 */
function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** e.g. "Mar 2026" / "thg 3, 2026". */
export function formatDate(date: DateInput, locale: Locale = defaultLocale): string {
  const value = toDate(date);
  if (!value) return "";
  return MONTH_YEAR_FORMAT[locale].format(value);
}

/** e.g. "15 March 2026" / "15 tháng 3, 2026". */
export function formatFullDate(date: DateInput, locale: Locale = defaultLocale): string {
  const value = toDate(date);
  if (!value) return "";
  return FULL_DATE_FORMAT[locale].format(value);
}

/**
 * A full date and time, e.g. "15 Mar 2026, 14:05".
 *
 * The format is pinned to UTC and to an explicit locale so the server and
 * the browser always produce the same string — a locale-dependent format
 * would differ between the server's timezone and the visitor's, which is a
 * classic hydration mismatch.
 */
export function formatDateTime(date: DateInput, locale: Locale = defaultLocale): string {
  const value = toDate(date);
  if (!value) return "";

  const datePart = MONTH_YEAR_FORMAT[locale].format(value);
  const timePart = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(value);

  return `${datePart}, ${timePart}`;
}

/** e.g. "Mar 2026 — Present" / "thg 3, 2026 — Hiện tại". */
export function formatDateRange(
  start: DateInput,
  end: DateInput,
  isCurrent = false,
  locale: Locale = defaultLocale,
): string {
  const from = formatDate(start, locale);
  const to = isCurrent ? PRESENT_LABELS[locale] : formatDate(end, locale);

  if (from && to) return `${from} — ${to}`;
  return from || to || "";
}

/**
 * Convert a date value to an ISO 8601 string.
 *
 * @returns The ISO string, or `null` when the value is missing or unparseable.
 */
export function toIsoString(date: DateInput): string | null {
  const value = toDate(date);
  return value ? value.toISOString() : null;
}

/** e.g. "3 days ago" / "3 ngày trước". */
export function formatRelativeTime(
  date: DateInput,
  locale: Locale = defaultLocale,
): string {
  const value = toDate(date);
  if (!value) return "";

  const seconds = Math.floor((Date.now() - value.getTime()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];

  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  for (const [unit, secondsInUnit] of units) {
    if (Math.abs(seconds) >= secondsInUnit) {
      return formatter.format(-Math.floor(seconds / secondsInUnit), unit);
    }
  }

  return formatter.format(-seconds, "second");
}

/** Compact count formatting: 1200 → "1.2K". */
export function formatCompactNumber(value: number, locale: Locale = defaultLocale): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
