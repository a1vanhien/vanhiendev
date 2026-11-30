import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes } from "react";

export type BadgeVariant = "default" | "accent" | "outline" | "success" | "warning" | "danger";

const VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-surface-raised text-fg-muted border-border",
  accent: "bg-accent-soft text-accent border-accent/30",
  outline: "bg-transparent text-fg-muted border-border",
  success: "bg-success/10 text-success border-success/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill border px-2.5 py-0.5 text-xs font-medium",
        VARIANTS[variant],
        className,
      )}
      {...props}
    />
  );
}
