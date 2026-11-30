import { cn } from "@/lib/utils/cn";
import type { ReactNode } from "react";

export interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

/**
 * Shown when a collection has no items. Always paired with an optional call
 * to action so the user is never left at a dead end.
 */
export function EmptyState({
  title,
  description,
  icon,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-border",
        "px-6 py-16 text-center",
        className,
      )}
    >
      {icon ? <div className="text-fg-subtle">{icon}</div> : null}
      <div className="flex flex-col gap-1">
        <p className="font-medium text-fg">{title}</p>
        {description ? <p className="max-w-md text-sm text-fg-muted">{description}</p> : null}
      </div>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
