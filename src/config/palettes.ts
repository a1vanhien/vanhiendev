/**
 * The accent palettes.
 *
 * The site is built around a single accent colour. Instead of one flat hue,
 * every palette defines **three** shades — the base colour plus two
 * companions — so the interface can build gradients, glows and aurora blobs
 * that stay in the same family.
 *
 * The palette is chosen in the admin **Settings** page and stored in
 * `site_settings.accentColor`. The server renders the matching CSS variables
 * into the document, so the very first paint already has the right colours.
 */

export interface AccentPalette {
  /** The stable identifier stored in the database. */
  id: string;
  /** The English label. */
  label: string;
  /** The Vietnamese label. */
  labelVi: string;
  /** The base accent colour — also what `accentColor` stores. */
  accent: string;
  /** The hover / emphasis shade. */
  hover: string;
  /** The second gradient shade. */
  second: string;
  /** The third gradient shade. */
  third: string;
}

/**
 * The available palettes.
 *
 * The first entry is the default and its `accent` matches the schema default
 * (`#6366f1`), so an existing installation keeps its current look.
 */
export const ACCENT_PALETTES: readonly AccentPalette[] = [
  {
    id: "indigo",
    label: "Indigo",
    labelVi: "Indigo",
    accent: "#6366f1",
    hover: "#818cf8",
    second: "#a855f7",
    third: "#ec4899",
  },
  {
    id: "aurora",
    label: "Aurora",
    labelVi: "Aurora",
    accent: "#06b6d4",
    hover: "#22d3ee",
    second: "#8b5cf6",
    third: "#f472b6",
  },
  {
    id: "sunset",
    label: "Sunset",
    labelVi: "Hoàng hôn",
    accent: "#f97316",
    hover: "#fb923c",
    second: "#ef4444",
    third: "#eab308",
  },
  {
    id: "emerald",
    label: "Emerald",
    labelVi: "Ngọc lục",
    accent: "#10b981",
    hover: "#34d399",
    second: "#14b8a6",
    third: "#84cc16",
  },
  {
    id: "rose",
    label: "Rose",
    labelVi: "Hồng",
    accent: "#f43f5e",
    hover: "#fb7185",
    second: "#ec4899",
    third: "#a855f7",
  },
  {
    id: "mono",
    label: "Mono",
    labelVi: "Đơn sắc",
    accent: "#64748b",
    hover: "#94a3b8",
    second: "#475569",
    third: "#cbd5e1",
  },
];

/** The palette used when nothing is stored in the database. */
export const DEFAULT_PALETTE: AccentPalette = ACCENT_PALETTES[0]!;

/**
 * Find the palette that owns a given accent colour.
 *
 * The lookup is case-insensitive and ignores the leading `#`, so a value
 * typed by hand in the admin still resolves.
 */
export function findPaletteByAccent(accent: string | null | undefined): AccentPalette {
  if (!accent) return DEFAULT_PALETTE;

  const normalized = accent.trim().toLowerCase().replace(/^#/, "");

  const match = ACCENT_PALETTES.find(
    (palette) => palette.accent.replace(/^#/, "").toLowerCase() === normalized,
  );

  return match ?? DEFAULT_PALETTE;
}
/**
 * Convert a hex colour to an `r g b` triplet.
 *
 * The result is used for the `rgb(... / <alpha>)` syntax, which keeps the
 * alpha channel independent of the hex value — so `--color-accent-soft` can
 * be derived from `--color-accent` with a single opacity.
 */
export function hexToRgbTriplet(hex: string): string {
  const normalized = hex.trim().replace(/^#/, "");

  if (!/^[0-9a-f]{6}$/i.test(normalized) && !/^[0-9a-f]{3}$/i.test(normalized)) {
    return "99 102 241";
  }

  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => char + char)
          .join("")
      : normalized;

  const value = Number.parseInt(full, 16);

  return `${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255}`;
}
