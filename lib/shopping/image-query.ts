import { z } from "zod";

import { getVisionAnalyzer } from "@/lib/ai/vision/factory";

const shoppingImageHintsSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  color: z.string().optional(),
  brand: z.string().optional(),
});

/**
 * Turn an inspiration image into a short marketplace search query.
 * Uses categorizeItem when available; otherwise honest failure (no invented products).
 */
export async function imageToShoppingQuery(imageUrl: string): Promise<
  | { ok: true; query: string }
  | { ok: false; error: string }
> {
  const vision = getVisionAnalyzer();
  if (!vision.ok) {
    return {
      ok: false,
      error: "Vision is not configured, so image search is unavailable.",
    };
  }

  try {
    const raw = await vision.analyzer.categorizeItem({ imageUrl });
    const parsed = shoppingImageHintsSchema.safeParse(raw);
    if (!parsed.success) {
      return {
        ok: false,
        error: "Could not extract a search query from that image.",
      };
    }

    const parts = [
      parsed.data.category,
      parsed.data.color,
      parsed.data.brand,
      parsed.data.name,
    ]
      .filter((value): value is string => Boolean(value?.trim()))
      .map((value) => value.trim());

    const query = parts.slice(0, 4).join(" ").trim();
    if (!query) {
      return {
        ok: false,
        error: "Could not extract a search query from that image.",
      };
    }
    return { ok: true, query: query.slice(0, 160) };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Image analysis failed for shopping search.",
    };
  }
}
