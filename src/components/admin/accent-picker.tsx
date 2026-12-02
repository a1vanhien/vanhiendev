"use client";

import { useState } from "react";
import { ACCENT_PALETTES } from "@/config/palettes";
import { cn } from "@/lib/utils/cn";

export interface AccentPickerProps {
  /** The currently stored accent colour (hex). */
  value: string;
  /** Translated labels. */
  labels?: {
    label?: string;
    hint?: string;
    palettes?: Record<string, string>;
  };
}

/**
 * The accent-palette picker for the admin settings page.
 *
 * Clicking a swatch updates the CSS variables on the document root straight
 * away, so the admin sees the new palette without saving. The chosen colour
 * is submitted through a hidden input.
 *
 * The variables are written to `document.documentElement` (not `body`) so
 * they win over the inline style the server renders on `<body>`.
 */
export function AccentPicker({ value, labels }: AccentPickerProps) {
  // The picker owns the selection: the parent never changes the stored value
  // while the admin is on the page, so no sync effect is needed.
  const [selected, setSelected] = useState(value);

  function applyPalette(accent: string, second: string, third: string, hover: string) {
    const root = document.documentElement;

    // Only the base colours are set. The translucent "soft" shades are
    // declared in `globals.css` with `color-mix()` against `var(--color-accent)`,
    // so they follow automatically.
    root.style.setProperty("--color-accent", accent);
    root.style.setProperty("--color-accent-hover", hover);
    root.style.setProperty("--color-accent-2", second);
    root.style.setProperty("--color-accent-3", third);
  }

  function handleSelect(paletteId: string) {
    const palette = ACCENT_PALETTES.find((item) => item.id === paletteId);
    if (!palette) return;

    setSelected(palette.accent);
    applyPalette(palette.accent, palette.second, palette.third, palette.hover);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-fg text-sm font-medium">{labels?.label ?? "Accent colour"}</span>

      <input type="hidden" name="accentColor" value={selected} />

      <div className="flex flex-wrap gap-2.5">
        {ACCENT_PALETTES.map((palette) => {
          const isSelected = palette.accent.toLowerCase() === selected.toLowerCase();

          return (
            <button
              key={palette.id}
              type="button"
              onClick={() => handleSelect(palette.id)}
              aria-pressed={isSelected}
              title={labels?.palettes?.[palette.id] ?? palette.label}
              className={cn(
                "group relative flex size-11 items-center justify-center rounded-full transition-transform",
                "focus-visible:outline-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
                isSelected ? "scale-110" : "hover:scale-105",
              )}
              style={{
                backgroundImage: `linear-gradient(135deg, ${palette.accent} 0%, ${palette.second} 55%, ${palette.third} 100%)`,
              }}
            >
              <span className="sr-only">{labels?.palettes?.[palette.id] ?? palette.label}</span>

              {isSelected ? (
                <span
                  aria-hidden="true"
                  className="ring-fg ring-offset-bg absolute inset-0 rounded-full ring-2 ring-offset-2"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      {labels?.hint ? <p className="text-fg-subtle text-xs">{labels.hint}</p> : null}
    </div>
  );
}
