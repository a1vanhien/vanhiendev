import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes } from "react";

export type CardVariant = "default" | "glass" | "glow";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Adds a hover elevation effect. */
  interactive?: boolean;
  /**
   * The surface treatment.
   *
   * - `default` — a plain surface.
   * - `glass` — a translucent, blurred panel (needs something behind it).
   * - `glow` — a surface with an accent glow and a cursor-tracking border.
   */
  variant?: CardVariant;
}

export function Card({
  className,
  interactive = false,
  variant = "default",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface",
        variant === "glass" && "glass",
        variant === "glow" && "card-glow",
        interactive &&
          "hover-lift hover:border-accent/50 hover:bg-surface-raised",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col gap-1.5 p-6", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-lg font-semibold tracking-tight", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-fg-muted", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("p-6 pt-0", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex items-center gap-3 p-6 pt-0", className)} {...props} />
  );
}
