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

/** e.g. "Mar 2026". */
export function formatDate(date: Date | null | undefined): string {
  if (!date) return "";
  return MONTH_YEAR_FORMAT.format(date);
}

/** e.g. "15 March 2026". */
export function formatFullDate(date: Date | null | undefined): string {
  if (!date) return "";
  return FULL_DATE_FORMAT.format(date);
}

/** e.g. "Mar 2026 — Present". */
export function formatDateRange(
  start: Date | null | undefined,
  end: Date | null | undefined,
  isCurrent = false,
): string {
  const from = formatDate(start);
  const to = isCurrent ? "Present" : formatDate(end);

  if (from && to) return `${from} — ${to}`;
  return from || to || "";
}

/** e.g. "3 days ago". */
export function formatRelativeTime(date: Date | null | undefined): string {
  if (!date) return "";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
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
