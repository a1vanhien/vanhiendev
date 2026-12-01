import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  /** Retry callback. When omitted, no retry button is rendered. */
  onRetry?: () => void;
  /** Label of the retry button. */
  retryLabel?: string;
  className?: string;
  children?: ReactNode;
}

export function ErrorState({
  title = "Something went wrong",
  description = "An unexpected error occurred. Please try again.",
  onRetry,
  retryLabel = "Try again",
  className,
  children,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-danger/40 bg-danger/5",
        "px-6 py-12 text-center",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <p className="font-medium text-fg">{title}</p>
        <p className="max-w-md text-sm text-fg-muted">{description}</p>
      </div>
      {children}
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 rounded-pill border border-border bg-surface px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-raised"
        >
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}
