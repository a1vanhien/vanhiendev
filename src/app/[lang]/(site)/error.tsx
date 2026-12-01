"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/error-state";
import { useDictionary } from "@/components/layout/locale-provider";

/**
 * Route-level error boundary.
 *
 * In production the user sees a generic message; the underlying error is
 * logged client-side with a digest reference. No internal information leaks
 * into the UI.
 *
 * The messages come from the locale context, so they are translated.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const dict = useDictionary();

  useEffect(() => {
    console.error("[route-error]", error.message, error.digest ?? "");
  }, [error, error.digest]);

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-24">
      <ErrorState
        title={dict.error.title}
        description={dict.error.description}
        onRetry={reset}
        retryLabel={dict.common.tryAgain}
      />
    </div>
  );
}
