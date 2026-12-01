import "server-only";

import { DatabaseUnavailableError } from "@/lib/db/errors";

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
    code === "P1017" ||
    code === "P1010" ||
    code === "ETIMEDOUT" ||
    code === "ENOTFOUND" ||
    code === "EAI_AGAIN" ||
    code === "ECONNRESET" ||
    code === "EPIPE" ||
    code === "57P01" || // admin_shutdown
    code === "57P02" || // crash_shutdown
    code === "57P03" || // cannot_connect_now
    code === "53300" || // too_many_connections
    code === "08006" || // connection_failure
    code === "08001" || // sqlclient_unable_to_establish_sqlconnection
    code === "08003" || // connection_does_not_exist
    code === "08004" // sqlserver_rejected_establishment_of_sqlconnection
  );
}

/**
 * Re-throw a database connectivity failure as a `DatabaseUnavailableError`.
 *
 * Callers that can render a sensible fallback (a default value, an empty
 * list) should catch it; callers that would otherwise render a 404 must let
 * it bubble up so the route degrades to dynamic rendering instead of baking a
 * permanent "not found" page into the build.
 */
export function throwIfDatabaseUnavailable(operation: string, error: unknown): void {
  if (isDatabaseUnavailable(error)) {
    throw new DatabaseUnavailableError(operation, error);
  }
}
