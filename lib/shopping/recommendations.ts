import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { upsertProductDrafts } from "@/lib/shopping/ingest";
import { amazonAdapter } from "@/lib/shopping/providers/amazon";
import { normalizeCurrencyCode } from "@/lib/shopping/currency";

function buildQuery(input: {
  preferredStyles: string[];
  fashionCategories: string[];
  improvement?: string | null;
}) {
  const style = input.preferredStyles[0]?.replace(/_/g, " ");
  const category = input.fashionCategories[0]?.replace(/_/g, " ") || "menswear";
  const improvement = input.improvement?.trim().slice(0, 80);
  return [category, style, "fashion", improvement]
    .filter(Boolean)
    .join(" ")
    .trim()
    .slice(0, 160);
}

export async function generateRecommendationsForUser(
  userId: string,
  options?: { max?: number },
) {
  if (!amazonAdapter.isConfigured()) {
    return { ok: false as const, upserted: 0, error: "amazon_not_configured" };
  }

  const supabase = createServiceSupabaseClient();
  const [{ data: profile }, { data: style }, { data: latestInsight }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("country, currency")
        .eq("id", userId)
        .maybeSingle(),
      supabase
        .from("style_profiles")
        .select("preferred_styles, fashion_categories, budget_band")
        .eq("user_id", userId)
        .maybeSingle(),
      supabase
        .from("outfit_analyses")
        .select("improvements")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const improvement = latestInsight?.improvements?.[0] ?? null;
  const query = buildQuery({
    preferredStyles: style?.preferred_styles ?? [],
    fashionCategories: style?.fashion_categories ?? [],
    improvement,
  });

  const search = await amazonAdapter.searchProducts({
    query: query || "mens fashion essentials",
    currency: normalizeCurrencyCode(profile?.currency),
    country: profile?.country?.trim().toUpperCase() || "IN",
    max: options?.max ?? 6,
  });

  if (!search.ok) {
    return {
      ok: false as const,
      upserted: 0,
      error: search.error || "search_failed",
    };
  }

  const { ids } = await upsertProductDrafts(search.drafts);
  let written = 0;
  for (const productId of ids) {
    const { error } = await supabase.from("product_recommendations").upsert(
      {
        user_id: userId,
        product_id: productId,
        reason: `Matched your style search: ${query}`,
        context_type: improvement ? "outfit" : "style",
        context_id: null,
      },
      { onConflict: "user_id,product_id,context_type" },
    );
    if (!error) written += 1;
  }

  return { ok: true as const, upserted: written, query };
}
