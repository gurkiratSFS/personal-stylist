import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { budgetMaxAmount } from "@/lib/shopping/options";
import { normalizeCurrencyCode } from "@/lib/shopping/currency";
import { upsertProductDrafts } from "@/lib/shopping/ingest";
import { getShoppingProviderStatus } from "@/lib/shopping/providers/registry";
import { amazonAdapter } from "@/lib/shopping/providers/amazon";
import {
  searchProductsSchema,
  wishlistProductSchema,
  unwishlistProductSchema,
  shoppingEmailOptInSchema,
} from "@/lib/shopping/schemas";

const PRODUCT_COLUMNS =
  "id, title, brand, category, image_url, description, provider, external_key, is_active, created_at";

async function loadShopperContext(userId: string) {
  const supabase = createServiceSupabaseClient();
  const [{ data: profile }, { data: style }] = await Promise.all([
    supabase
      .from("profiles")
      .select("country, currency, shopping_recs_email_opt_in")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("style_profiles")
      .select("preferred_styles, fashion_categories, budget_band")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);
  return {
    country: profile?.country?.trim().toUpperCase() || "IN",
    currency: normalizeCurrencyCode(profile?.currency),
    emailOptIn: Boolean(profile?.shopping_recs_email_opt_in),
    preferredStyles: style?.preferred_styles ?? [],
    fashionCategories: style?.fashion_categories ?? [],
    budgetBand: style?.budget_band ?? null,
  };
}

export async function getShoppingProviderBanner() {
  return getShoppingProviderStatus();
}

export async function searchAndIngestProducts(
  userId: string,
  input: { query: string; budget?: string; style?: string },
) {
  const values = searchProductsSchema.parse(input);
  const ctx = await loadShopperContext(userId);
  const providers = getShoppingProviderStatus();
  const amazonReady = providers.find((p) => p.id === "amazon")?.configured;

  if (!amazonReady) {
    return {
      providers,
      query: values.query,
      items: [] as Awaited<ReturnType<typeof hydrateProducts>>,
      error: "amazon_not_configured" as const,
    };
  }

  const styleHint = values.style?.trim();
  const query = [values.query, styleHint].filter(Boolean).join(" ").trim();
  const result = await amazonAdapter.searchProducts({
    query,
    budgetMax: budgetMaxAmount(values.budget),
    currency: ctx.currency,
    country: ctx.country,
    max: 12,
  });

  if (!result.ok) {
    return {
      providers,
      query,
      items: [] as Awaited<ReturnType<typeof hydrateProducts>>,
      error: result.error || "search_failed",
    };
  }

  const { ids } = await upsertProductDrafts(result.drafts);
  const items = await hydrateProducts(ids, userId);
  return { providers, query, items, error: null };
}

async function hydrateProducts(ids: string[], userId: string) {
  if (ids.length === 0) return [];
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `${PRODUCT_COLUMNS}, product_offers(id, retailer, price, currency, availability, product_url, is_affiliate, fetched_at), product_reviews_summary(rating, review_count, summary_text)`,
    )
    .in("id", ids)
    .eq("is_active", true);
  if (error) throw new Error(error.message);

  const wishlist = await getDefaultWishlist(userId);
  const { data: saved } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("wishlist_id", wishlist.id);
  const savedIds = new Set((saved ?? []).map((s) => s.product_id));

  const byId = new Map((data ?? []).map((row) => [row.id, row]));
  return ids
    .map((id) => byId.get(id))
    .filter(Boolean)
    .map((row) => ({
      ...row!,
      offers: row!.product_offers ?? [],
      reviews: row!.product_reviews_summary,
      saved: savedIds.has(row!.id),
    }));
}

export async function getProductDetail(userId: string, productId: string) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `${PRODUCT_COLUMNS}, product_offers(id, retailer, price, currency, availability, product_url, is_affiliate, fetched_at), product_reviews_summary(rating, review_count, summary_text)`,
    )
    .eq("id", productId)
    .eq("is_active", true)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;

  const wishlist = await getDefaultWishlist(userId);
  const { data: saved } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("wishlist_id", wishlist.id)
    .eq("product_id", productId)
    .maybeSingle();

  return {
    ...data,
    offers: data.product_offers ?? [],
    reviews: data.product_reviews_summary,
    saved: Boolean(saved),
    providers: getShoppingProviderStatus(),
  };
}

export async function getDefaultWishlist(userId: string) {
  const supabase = await createServerSupabaseClient();
  const { data: existing } = await supabase
    .from("wishlists")
    .select("id, name, user_id, created_at")
    .eq("user_id", userId)
    .eq("name", "Saved")
    .maybeSingle();
  if (existing) return existing;

  const { data, error } = await supabase
    .from("wishlists")
    .insert({ user_id: userId, name: "Saved" })
    .select("id, name, user_id, created_at")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function listWishlist(userId: string) {
  const wishlist = await getDefaultWishlist(userId);
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("wishlist_items")
    .select(
      `id, notes, created_at, product_id, products(${PRODUCT_COLUMNS}, product_offers(price, currency, retailer, product_url, is_affiliate), product_reviews_summary(rating, review_count))`,
    )
    .eq("wishlist_id", wishlist.id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return {
    wishlist,
    items: (data ?? []).map((row) => ({
      ...row,
      product: row.products
        ? {
            ...row.products,
            offers: row.products.product_offers ?? [],
            reviews: row.products.product_reviews_summary,
          }
        : null,
    })),
  };
}

export async function addToWishlist(
  userId: string,
  input: { product_id: string; notes?: string },
) {
  const values = wishlistProductSchema.parse(input);
  const wishlist = await getDefaultWishlist(userId);
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("wishlist_items")
    .upsert(
      {
        wishlist_id: wishlist.id,
        product_id: values.product_id,
        notes: values.notes ?? null,
      },
      { onConflict: "wishlist_id,product_id" },
    )
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function removeFromWishlist(userId: string, productId: string) {
  const values = unwishlistProductSchema.parse({ product_id: productId });
  const wishlist = await getDefaultWishlist(userId);
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("wishlist_items")
    .delete()
    .eq("wishlist_id", wishlist.id)
    .eq("product_id", values.product_id);
  if (error) throw new Error(error.message);
}

export async function listRecommendationsForUser(userId: string, limit = 8) {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("product_recommendations")
    .select(
      `id, reason, context_type, created_at, product_id, products(${PRODUCT_COLUMNS}, product_offers(price, currency, retailer, product_url, is_affiliate), product_reviews_summary(rating, review_count))`,
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({
    ...row,
    product: row.products
      ? {
          ...row.products,
          offers: row.products.product_offers ?? [],
          reviews: row.products.product_reviews_summary,
        }
      : null,
  }));
}

export async function getShoppingEmailOptIn(userId: string) {
  const ctx = await loadShopperContext(userId);
  return ctx.emailOptIn;
}

export async function setShoppingEmailOptIn(userId: string, optIn: boolean) {
  const values = shoppingEmailOptInSchema.parse({
    shopping_recs_email_opt_in: optIn,
  });
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      shopping_recs_email_opt_in: values.shopping_recs_email_opt_in,
    })
    .eq("id", userId);
  if (error) throw new Error(error.message);
}

export { loadShopperContext };
