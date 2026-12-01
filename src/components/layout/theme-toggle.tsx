"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/layout/theme-provider";
import { cn } from "@/lib/utils/cn";

export interface ThemeToggleProps {
  /** Accessible label for the action that switches to the light theme. */
  lightLabel?: string;
  /** Accessible label for the action that switches to the dark theme. */
  darkLabel?: string;
  className?: string;
}

/**
 * Switches between light and dark mode.
 *
 * HYDRATION NOTE
 * --------------
 * The visible icon and the accessible label are driven by **CSS** (keyed off
 * the `data-theme` attribute that the blocking bootstrap script sets on
 * <html> before the first paint) rather than by React state.
 *
 * If the icon were chosen from React state, the server would render "dark"
 * (it cannot know the visitor's preference) while the client rendered
 * "light" — producing a hydration mismatch on every page load for visitors
 * whose stored or OS theme is light.
 */
export function ThemeToggle({
  lightLabel = "Switch to light theme",
  darkLabel = "Switch to dark theme",
  className,
}: ThemeToggleProps) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-pill border border-border",
        "bg-surface text-fg-muted transition-colors",
        "hover:border-accent/50 hover:text-fg",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
    >
      {/* Icons are swapped by CSS based on `data-theme` — see globals.css. */}
      <Sun className="theme-toggle-icon theme-toggle-icon--sun size-4" aria-hidden="true" />
      <Moon className="theme-toggle-icon theme-toggle-icon--moon size-4" aria-hidden="true" />

      {/* The accessible name is likewise swapped by CSS, so the server and
          client markup stay identical. Only the active label is rendered in
          the accessibility tree — the other is `display: none`. */}
      <span className="sr-only theme-toggle-icon theme-toggle-icon--sun">{lightLabel}</span>
      <span className="sr-only theme-toggle-icon theme-toggle-icon--moon">{darkLabel}</span>
    </button>
  );
}
