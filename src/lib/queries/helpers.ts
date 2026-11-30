import "server-only";

/**
 * Shared helpers for the read layer.
 */

/**
 * Log a database connectivity failure without leaking connection details.
 *
 * Connection errors can embed the database URL; log only a stable error code
 * and a truncated message so no credentials ever reach the logs.
 */
export function logDatabaseUnavailable(operation: string, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "UNKNOWN";

  console.warn(`[db] ${operation} unavailable (${code}). Falling back to defaults.`, {
    message: message.slice(0, 200),
  });
}

/**
 * True when the error indicates the database is unreachable, rather than a
 * genuine query failure.
 */
export function isDatabaseUnavailable(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;

  const code = "code" in error ? String((error as { code: unknown }).code) : "";
  return (
    code === "ECONNREFUSED" ||
    code === "P1001" ||
    code === "P1002" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    code === "EAI_AGAIN" ||
    code === "ECONNRESET"
  );
}
