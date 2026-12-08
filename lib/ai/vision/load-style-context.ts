import type { StyleContextSummary } from "@/lib/ai/vision/provider";
import { getEffectiveColorProfile } from "@/lib/color/effective";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

const STYLE_COLUMNS =
  "preferred_styles, fashion_categories, budget_band, climate, lifestyle, favorite_colors, disliked_colors, fit_preferences, summary";

function paletteNamesFromEffective(
  palette: { name: string; role: string }[],
): string[] {
  const preferred = palette.filter(
    (swatch) => swatch.role === "best" || swatch.role === "good",
  );
  const source = preferred.length > 0 ? preferred : palette;
  return source.slice(0, 8).map((swatch) => swatch.name);
}

/** Style DNA + effective color undertone/palette for vision prompts. */
export async function loadStyleContextForAi(
  userId: string,
): Promise<StyleContextSummary | undefined> {
  const supabase = createServiceSupabaseClient();
  const [{ data: style }, { data: color }] = await Promise.all([
    supabase
      .from("style_profiles")
      .select(STYLE_COLUMNS)
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("color_profiles")
      .select(
        "undertone_estimate, undertone_override, palette, palette_override, confidence, summary, user_corrections",
      )
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (!style && !color) return undefined;

  const effective = color ? getEffectiveColorProfile(color) : null;
  const colorPaletteNames = effective
    ? paletteNamesFromEffective(effective.palette)
    : [];

  return {
    ...(style ?? {}),
    colorUndertone: effective?.undertone ?? null,
    colorPaletteNames:
      colorPaletteNames.length > 0 ? colorPaletteNames : undefined,
  };
}
