/**
 * Formatting helpers for dates and other display values.
 * Kept free of React so they can be unit-tested and reused in RSC and
 * Server Actions alike.
 */

const MONTH_YEAR_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const FULL_DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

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

/** e.g. "Mar 2026". */
export function formatDate(date: DateInput): string {
  const value = toDate(date);
  if (!value) return "";
  return MONTH_YEAR_FORMAT.format(value);
}

/** e.g. "15 March 2026". */
export function formatFullDate(date: DateInput): string {
  const value = toDate(date);
  if (!value) return "";
  return FULL_DATE_FORMAT.format(value);
}

/** e.g. "Mar 2026 — Present". */
export function formatDateRange(
  start: DateInput,
  end: DateInput,
  isCurrent = false,
): string {
  const from = formatDate(start);
  const to = isCurrent ? "Present" : formatDate(end);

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

/** e.g. "3 days ago". */
export function formatRelativeTime(date: DateInput): string {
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

  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  for (const [unit, secondsInUnit] of units) {
    if (Math.abs(seconds) >= secondsInUnit) {
      return formatter.format(-Math.floor(seconds / secondsInUnit), unit);
    }
  }

  return formatter.format(-seconds, "second");
}

/** Compact count formatting: 1200 → "1.2K". */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
