"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/error-state";

/**
 * Route-level error boundary.
 *
 * In production the user sees a generic message; the underlying error is
 * logged client-side with a digest reference. No internal information leaks
 * into the UI.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[route-error]", error.message, error.digest ?? "");
  }, [error, error.digest]);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-24">
      <ErrorState
        title="This page could not be loaded"
        description="An unexpected error occurred while rendering this page. Please try again."
        onRetry={reset}
      />
    </div>
  );
}
