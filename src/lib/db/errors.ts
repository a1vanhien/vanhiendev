/**
 * Database availability errors.
 *
 * A read query can fail for two very different reasons:
 *
 *  1. The row genuinely does not exist → the page should render a 404.
 *  2. The database is unreachable (connection refused, timeout, pool
 *     exhausted) → the row may well exist, so rendering a 404 would be a lie.
 *
 * Case 2 is the dangerous one during `next build`: if the database is briefly
 * unavailable while a page is being prerendered, `notFound()` bakes a
 * permanent 404 page into the build output, even though the route exists and
 * works fine once the database is back.
 *
 * The read layer therefore throws `DatabaseUnavailableError` for case 2, and
 * the affected pages fall back to dynamic rendering instead of a 404.
 */

export class DatabaseUnavailableError extends Error {
  readonly code: string;

  constructor(operation: string, cause: unknown) {
    const code =
      typeof cause === "object" && cause !== null && "code" in cause
        ? String((cause as { code: unknown }).code)
        : "UNKNOWN";

    super(`Database unavailable while running "${operation}" (${code})`);
    this.name = "DatabaseUnavailableError";
    this.code = code;
  }
}
