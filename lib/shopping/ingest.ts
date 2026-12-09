import type { Json } from "@/lib/database.types";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import type { NormalizedProductDraft } from "@/lib/shopping/schemas";

type JsonObject = Exclude<Json, string | number | boolean | null | Json[]>;

function asJsonObject(value: Record<string, unknown>): JsonObject {
  return value as JsonObject;
}

export async function upsertProductDraft(draft: NormalizedProductDraft) {
  const supabase = createServiceSupabaseClient();

  const { data: product, error: productError } = await supabase
    .from("products")
    .upsert(
      {
        provider: draft.provider,
        external_key: draft.external_key,
        title: draft.title,
        brand: draft.brand ?? null,
        category: draft.category ?? null,
        image_url: draft.image_url ?? null,
        description: draft.description,
        raw_metadata: asJsonObject(draft.raw_metadata),
        is_active: true,
      },
      { onConflict: "provider,external_key" },
    )
    .select("id")
    .single();

  if (productError || !product) {
    throw new Error(productError?.message || "Could not upsert product.");
  }

  const { error: offerError } = await supabase.from("product_offers").upsert(
    {
      product_id: product.id,
      retailer: draft.offer.retailer,
      price: draft.offer.price ?? null,
      currency: draft.offer.currency,
      availability: draft.offer.availability ?? null,
      product_url: draft.offer.product_url,
      is_affiliate: draft.offer.is_affiliate,
      fetched_at: new Date().toISOString(),
    },
    { onConflict: "product_id,retailer" },
  );
  if (offerError) throw new Error(offerError.message);

  if (draft.reviews) {
    const { error: reviewsError } = await supabase
      .from("product_reviews_summary")
      .upsert(
        {
          product_id: product.id,
          rating: draft.reviews.rating ?? null,
          review_count: draft.reviews.review_count,
          summary_text: draft.reviews.summary_text ?? null,
        },
        { onConflict: "product_id" },
      );
    if (reviewsError) throw new Error(reviewsError.message);
  }

  return product.id;
}

export async function upsertProductDrafts(drafts: NormalizedProductDraft[]) {
  let upserted = 0;
  const ids: string[] = [];
  const errors: string[] = [];
  for (const draft of drafts) {
    try {
      const id = await upsertProductDraft(draft);
      ids.push(id);
      upserted += 1;
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "upsert_failed");
    }
  }
  return { upserted, ids, errors };
}
