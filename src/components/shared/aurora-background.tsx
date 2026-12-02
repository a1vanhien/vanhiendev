import { cn } from "@/lib/utils/cn";

/**
 * The ambient aurora background.
 *
 * Three large, blurred colour fields drift slowly behind the content. The
 * animation is a pure CSS transform (see `.aurora` in `globals.css`), so the
 * component itself is a static server component — it costs no JavaScript.
 *
 * The blobs are decorative only: they are `aria-hidden` and never intercept
 * pointer events.
 */
export interface AuroraBackgroundProps {
  /** Which set of blobs to render. */
  variant?: "hero" | "subtle";
  /** Extra classes for the wrapper. */
  className?: string;
}

export function AuroraBackground({ variant = "hero", className }: AuroraBackgroundProps) {
  const subtle = variant === "subtle";

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
    >
      <div className={cn("aurora aurora-1", subtle && "aurora-subtle")} />
      <div className={cn("aurora aurora-2", subtle && "aurora-subtle")} />
      <div className={cn("aurora aurora-3", subtle && "aurora-subtle")} />
    </div>
  );
}
