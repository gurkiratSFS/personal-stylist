import type { StyleContextSummary } from "@/lib/ai/vision/provider";
import { getEffectiveColorProfile } from "@/lib/color/effective";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";

const STYLE_COLUMNS =
  "preferred_styles, fashion_categories, budget_band, climate, lifestyle, favorite_colors, disliked_colors, fit_preferences, summary";

const STYLE_CONTEXT_TTL_MS = 60_000;

type StyleCacheEntry = {
  expiresAt: number;
  value: StyleContextSummary | undefined;
};

/** Process-local cache; enough to skip repeat DB hits during a chat burst. */
const styleContextCache = new Map<string, StyleCacheEntry>();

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
  const cached = styleContextCache.get(userId);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.value;
  }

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

  let value: StyleContextSummary | undefined;
  if (!style && !color) {
    value = undefined;
  } else {
    const effective = color ? getEffectiveColorProfile(color) : null;
    const colorPaletteNames = effective
      ? paletteNamesFromEffective(effective.palette)
      : [];

    value = {
      ...(style ?? {}),
      colorUndertone: effective?.undertone ?? null,
      colorPaletteNames:
        colorPaletteNames.length > 0 ? colorPaletteNames : undefined,
    };
  }

  styleContextCache.set(userId, {
    expiresAt: Date.now() + STYLE_CONTEXT_TTL_MS,
    value,
  });

  return value;
}
