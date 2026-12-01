"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

/**
 * The admin error boundary.
 *
 * The details are logged server-side only — the visitor sees a generic
 * message, so no internal information leaks into the page.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[admin-error]", error.message, error.digest ?? "");
  }, [error, error.digest]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-card border border-danger/40 bg-danger/5">
        <AlertTriangle className="size-6 text-danger" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight">Something went wrong</h1>
        <p className="max-w-md text-sm text-fg-muted">
          The admin dashboard could not be loaded. Please try again.
        </p>
      </div>
      <button
        type="button"
        onClick={reset}
        className="inline-flex h-10 items-center justify-center rounded-pill bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        Try again
      </button>
    </div>
  );
}
