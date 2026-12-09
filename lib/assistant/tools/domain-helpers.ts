import { randomUUID } from "crypto";

import {
  CHAT_ATTACHMENTS_BUCKET,
  signChatAttachment,
} from "@/lib/assistant/service";
import {
  OUTFIT_IMAGES_BUCKET,
  buildOutfitStoragePath,
  enqueueOutfitAnalysis,
  registerOutfit,
} from "@/lib/outfits/service";
import { getStyleProfileForUser } from "@/lib/style-profile/service";
import { createServiceSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getProductDetail } from "@/lib/shopping/service";
import { listDiscoverFeed } from "@/lib/trends/service";

/** Copy a chat attachment into outfit-images and enqueue analysis. */
export async function analyzeChatAttachmentAsOutfit(
  userId: string,
  input: {
    storage_path: string;
    mime_type?: string;
    filename?: string;
    feedback_depth?: "casual" | "detailed" | "improvement";
  },
) {
  if (!input.storage_path.startsWith(`${userId}/`)) {
    throw new Error("You can only analyze your own attachments.");
  }

  const admin = createServiceSupabaseClient();
  const { data: blob, error: downloadError } = await admin.storage
    .from(CHAT_ATTACHMENTS_BUCKET)
    .download(input.storage_path);
  if (downloadError || !blob) {
    throw new Error(downloadError?.message || "Could not read attachment.");
  }

  const outfitId = randomUUID();
  const filename = input.filename || "chat-outfit.jpg";
  const imagePath = buildOutfitStoragePath(userId, outfitId, filename);
  const buffer = Buffer.from(await blob.arrayBuffer());
  const mimeType = input.mime_type || blob.type || "image/jpeg";

  const { error: uploadError } = await admin.storage
    .from(OUTFIT_IMAGES_BUCKET)
    .upload(imagePath, buffer, { contentType: mimeType, upsert: false });
  if (uploadError) throw new Error(uploadError.message);

  const outfit = await registerOutfit(userId, {
    image_path: imagePath,
    consent_storage: true,
    consent_ai_processing: "granted",
    mime_type: mimeType as "image/jpeg" | "image/png" | "image/webp",
    bytes: buffer.byteLength,
    title: "Chat upload",
    notes: undefined,
  });

  // Ensure outfit id matches storage folder when possible — register creates its own id.
  // Analysis uses the registered outfit row.
  const job = await enqueueOutfitAnalysis(userId, {
    outfit_id: outfit.id,
    feedback_depth: input.feedback_depth ?? "detailed",
  });

  return {
    outfit_id: outfit.id,
    job_id: job.jobId,
    href: `/analyze?outfit=${outfit.id}`,
    status: "queued" as const,
  };
}

export async function generateOutfitIdeasForUser(
  userId: string,
  input: { occasion?: string; count?: number },
) {
  const style = await getStyleProfileForUser(userId);
  const count = Math.min(Math.max(input.count ?? 4, 1), 6);
  const styles = style?.preferred_styles ?? [];
  const categories = style?.fashion_categories ?? [];
  const colors = style?.favorite_colors ?? [];
  const occasion = input.occasion?.trim() || "everyday";

  const ideas = Array.from({ length: count }, (_, index) => {
    const styleLabel = styles[index % Math.max(styles.length, 1)] || "smart casual";
    const category =
      categories[index % Math.max(categories.length, 1)] || "tops";
    const color = colors[index % Math.max(colors.length, 1)] || "neutral";
    return {
      title: `${occasion} look ${index + 1}`,
      occasion,
      style: styleLabel,
      pieces: [
        `${color} ${category} piece`,
        "Complementary bottom with clean lines",
        "Simple shoes that match the formality",
        "One accessory that echoes your palette",
      ],
      rationale: style?.summary
        ? `Drawn from your style notes and ${styleLabel} preference.`
        : `Built around ${styleLabel} for ${occasion}.`,
    };
  });

  return { ideas, href: "/analyze" };
}

export async function createGroomingRoutineForUser(
  userId: string,
  input: {
    title: string;
    category: "skincare" | "haircare" | "grooming";
    disclaimer?: string;
    items: Array<{
      instruction: string;
      frequency?: string;
      step_order?: number;
    }>;
  },
) {
  const supabase = await createServerSupabaseClient();
  let sessionId: string | null = null;

  const { data: latest } = await supabase
    .from("grooming_sessions")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (latest?.id) {
    sessionId = latest.id;
  } else {
    const { data: session, error } = await supabase
      .from("grooming_sessions")
      .insert({
        user_id: userId,
        source_photo_id: null,
        source_photo_path: "assistant/manual",
        consent_ai_processing: "granted",
        summary: "Routine created from Assistant",
        confidence: "medium",
        status: "ready",
      })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    sessionId = session.id;
  }

  const { data: routine, error: routineError } = await supabase
    .from("grooming_routines")
    .insert({
      session_id: sessionId,
      user_id: userId,
      title: input.title.trim(),
      category: input.category,
      disclaimer:
        input.disclaimer?.trim() ||
        "Practice guidance only — not medical advice.",
    })
    .select("id, session_id, title, category, disclaimer, created_at")
    .single();

  if (routineError) throw new Error(routineError.message);

  const items = input.items.map((item, index) => ({
    routine_id: routine.id,
    user_id: userId,
    step_order: item.step_order ?? index + 1,
    instruction: item.instruction.trim(),
    frequency: item.frequency?.trim() || null,
  }));

  if (items.length) {
    const { error: itemsError } = await supabase
      .from("grooming_routine_items")
      .insert(items);
    if (itemsError) throw new Error(itemsError.message);
  }

  return { routine, items, href: "/grooming" };
}

export async function compareProductsForUser(
  userId: string,
  productIds: string[],
) {
  const unique = [...new Set(productIds)].slice(0, 4);
  const details = await Promise.all(
    unique.map(async (id) => {
      try {
        const detail = await getProductDetail(userId, id);
        if (!detail) return { product_id: id, error: "not_found" };
        return {
          product_id: id,
          title: detail.title,
          brand: detail.brand,
          offers: detail.offers.map((o) => ({
            retailer: o.retailer,
            price: o.price,
            currency: o.currency,
            product_url: o.product_url,
            is_affiliate: o.is_affiliate,
          })),
          href: `/shopping/${id}`,
        };
      } catch (error) {
        return {
          product_id: id,
          error: error instanceof Error ? error.message : "compare_failed",
        };
      }
    }),
  );
  return { products: details };
}

export async function searchTrendsForUser(
  userId: string,
  input: { query?: string; category?: string; limit?: number },
) {
  const feed = await listDiscoverFeed(userId, {
    category: input.category,
    limit: 48,
  });
  const q = input.query?.trim().toLowerCase();
  let items = feed.items;
  if (q) {
    items = items.filter((item) => {
      const hay = `${item.title} ${item.description ?? ""} ${item.category}`.toLowerCase();
      return hay.includes(q);
    });
  }
  const limit = Math.min(input.limit ?? 8, 16);
  return {
    query: input.query ?? null,
    items: items.slice(0, limit).map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      region: item.region,
      freshness: item.freshness,
      href: `/discover/${item.id}`,
    })),
  };
}

export async function searchTrendVideosForUser(
  userId: string,
  input: { query?: string; limit?: number },
) {
  const feed = await listDiscoverFeed(userId, { limit: 48 });
  const q = input.query?.trim().toLowerCase();
  const videos = feed.items.flatMap((item) =>
    (item.videos ?? []).map((video) => ({
      trend_id: item.id,
      trend_title: item.title,
      ...video,
      href: `/discover/${item.id}`,
    })),
  );
  const filtered = q
    ? videos.filter((video) => {
        const hay = `${video.title} ${video.trend_title}`.toLowerCase();
        return hay.includes(q);
      })
    : videos;
  return {
    query: input.query ?? null,
    videos: filtered.slice(0, Math.min(input.limit ?? 8, 16)),
  };
}

export async function signedChatImageUrl(userId: string, storagePath: string) {
  return signChatAttachment(userId, storagePath, 5 * 60);
}
