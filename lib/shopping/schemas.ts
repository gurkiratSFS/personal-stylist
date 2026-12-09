import { z } from "zod";

import {
  REC_CONTEXT_TYPES,
  SHOPPING_PROVIDERS,
  SHOPPING_RETAILERS,
  optionValues,
} from "@/lib/shopping/options";

const provider = z.enum(
  optionValues(SHOPPING_PROVIDERS) as [string, ...string[]],
);
const retailer = z.enum(
  optionValues(SHOPPING_RETAILERS) as [string, ...string[]],
);
const contextType = z.enum(
  optionValues(REC_CONTEXT_TYPES) as [string, ...string[]],
);

export const normalizedProductDraftSchema = z
  .object({
    provider,
    external_key: z.string().trim().min(1).max(200),
    title: z.string().trim().min(1).max(300),
    brand: z.string().trim().max(120).optional(),
    category: z.string().trim().max(80).optional(),
    image_url: z.string().url().optional(),
    description: z.string().trim().max(4000).default(""),
    offer: z.object({
      retailer,
      price: z.number().nonnegative().optional(),
      currency: z.string().trim().length(3).default("INR"),
      availability: z.string().trim().max(80).optional(),
      product_url: z.string().url(),
      is_affiliate: z.boolean().default(false),
    }),
    reviews: z
      .object({
        rating: z.number().min(0).max(5).optional(),
        review_count: z.number().int().nonnegative().default(0),
        summary_text: z.string().trim().max(1000).optional(),
      })
      .optional(),
    raw_metadata: z.record(z.string(), z.unknown()).default({}),
  })
  .superRefine((value, ctx) => {
    if (!value.offer.product_url?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Offer requires a product URL.",
        path: ["offer", "product_url"],
      });
    }
  });

export type NormalizedProductDraft = z.infer<
  typeof normalizedProductDraftSchema
>;

export const searchProductsSchema = z.object({
  query: z.string().trim().min(1).max(200),
  budget: z.string().trim().max(40).optional(),
  style: z.string().trim().max(40).optional(),
});

export const wishlistProductSchema = z.object({
  product_id: z.uuid(),
  notes: z.string().trim().max(400).optional(),
});

export const unwishlistProductSchema = z.object({
  product_id: z.uuid(),
});

export const shoppingEmailOptInSchema = z.object({
  shopping_recs_email_opt_in: z.coerce.boolean(),
});
