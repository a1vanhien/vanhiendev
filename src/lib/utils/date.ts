/**
 * Date normalisation helpers.
 *
 * WHY THIS EXISTS
 * ---------------
 * `unstable_cache` persists its result as JSON. `Date` instances therefore
 * come back as ISO **strings** on a cache hit, while the very first render
 * (a cache miss) receives real `Date` objects straight from Prisma.
 *
 * That inconsistency is a classic source of bugs: code that calls
 * `value.toISOString()` works on the first render and then throws
 * `TypeError: value.toISOString is not a function` once the cache is warm.
 *
 * These helpers make the return type deterministic regardless of whether the
 * value came from the cache or the database.
 *
 * This module is deliberately free of `server-only` so that it can be unit
 * tested and reused from Client Components.
 */

/** A date value that may come from the database or from the cache layer. */
export type DateInput = Date | string | null | undefined;

/**
 * Normalise a date input into a `Date`.
 *
 * @returns A `Date`, or `null` when the value is missing or unparseable.
 */
export function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Convert the given date fields of a single record to `Date`.
 *
 * The input is not mutated.
 */
export function withDateFields<T extends Record<string, unknown>, K extends keyof T>(
  row: T,
  ...fields: K[]
): T {
  const next = { ...row } as T;

  for (const field of fields) {
    next[field] = toDate(next[field] as DateInput) as T[K];
  }

  return next;
}

/**
 * Map a list of records, converting the given date fields to `Date`.
 *
 * The input is not mutated.
 */
export function withDates<T extends Record<string, unknown>, K extends keyof T>(
  rows: T[],
  ...fields: K[]
): T[] {
  return rows.map((row) => withDateFields(row, ...fields));
}
