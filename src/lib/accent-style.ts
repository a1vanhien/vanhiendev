import { findPaletteByAccent } from "@/config/palettes";
import type { CSSProperties } from "react";

/**
 * The accent variables injected into the document.
 *
 * The palette is a *server* concern: the values come from the database, and
 * they have to be correct in the very first HTML response — otherwise the
 * page would flash the default palette before the client script corrects it.
 *
 * The variables are emitted as an inline `style` attribute on `<html>`, which
 * keeps them out of the CSS bundle and lets them override the `@theme`
 * defaults without a second round-trip.
 *
 * Only the *base* colours are written here. The translucent "soft" shades are
 * derived with `color-mix()` in `globals.css`, so they always follow whichever
 * palette is active.
 */
export function accentStyle(accent: string | null | undefined): CSSProperties {
  const palette = findPaletteByAccent(accent);

  return {
    "--color-accent": palette.accent,
    "--color-accent-hover": palette.hover,
    "--color-accent-2": palette.second,
    "--color-accent-3": palette.third,
  } as CSSProperties;
}
