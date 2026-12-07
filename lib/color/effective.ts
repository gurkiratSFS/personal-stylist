import type { PaletteSwatch } from "@/lib/color/schemas";

export type ColorProfileRow = {
  undertone_estimate: string;
  undertone_override: string | null;
  palette: unknown;
  palette_override: unknown;
  confidence: string;
  summary: string | null;
  user_corrections: unknown;
};

function asSwatches(value: unknown): PaletteSwatch[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry) => {
    return (
      entry &&
      typeof entry === "object" &&
      typeof (entry as { name?: unknown }).name === "string" &&
      typeof (entry as { hex?: unknown }).hex === "string" &&
      typeof (entry as { role?: unknown }).role === "string"
    );
  }) as PaletteSwatch[];
}

/** Effective undertone/palette = override when set, else estimate. */
export function getEffectiveColorProfile(row: ColorProfileRow) {
  const estimatedPalette = asSwatches(row.palette);
  const overridePalette = asSwatches(row.palette_override);
  const undertone = row.undertone_override || row.undertone_estimate;
  const palette =
    overridePalette.length > 0 ? overridePalette : estimatedPalette;
  const corrections =
    row.user_corrections && typeof row.user_corrections === "object"
      ? (row.user_corrections as Record<string, unknown>)
      : {};

  return {
    undertone,
    undertoneSource: row.undertone_override ? ("override" as const) : ("estimate" as const),
    palette,
    paletteSource:
      overridePalette.length > 0 ? ("override" as const) : ("estimate" as const),
    confidence: row.confidence,
    summary: row.summary,
    corrections,
  };
}
