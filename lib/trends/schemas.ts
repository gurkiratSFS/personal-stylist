import { z } from "zod";

import {
  TREND_CATEGORIES,
  TREND_PROVIDERS,
  TREND_STATUSES,
  optionValues,
} from "@/lib/trends/options";

const category = z.enum(
  optionValues(TREND_CATEGORIES) as [string, ...string[]],
);
const provider = z.enum(
  optionValues(TREND_PROVIDERS) as [string, ...string[]],
);
const status = z.enum(optionValues(TREND_STATUSES) as [string, ...string[]]);

export const normalizedTrendDraftSchema = z
  .object({
    provider,
    external_key: z.string().trim().min(1).max(200),
    title: z.string().trim().min(1).max(200),
    description: z.string().trim().max(2000).default(""),
    category,
    region: z.string().trim().min(2).max(16).default("global"),
    status: status.default("unknown"),
    source_url: z.string().url(),
    published_at: z.coerce.date(),
    media: z
      .array(
        z.object({
          media_type: z.enum(["image", "video_thumb"]),
          media_url: z.string().url(),
          width: z.number().int().positive().optional(),
          height: z.number().int().positive().optional(),
        }),
      )
      .default([]),
    video: z
      .object({
        platform: z.enum(["youtube", "pinterest", "other"]),
        video_id: z.string().trim().min(1).max(128),
        title: z.string().trim().min(1).max(200),
        thumbnail_url: z.string().url().optional(),
        embed_url: z.string().url().optional(),
        published_at: z.coerce.date().optional(),
      })
      .optional(),
    source: z
      .object({
        external_id: z.string().trim().min(1).max(128),
        name: z.string().trim().min(1).max(120),
        homepage_url: z.string().url().optional(),
      })
      .optional(),
    raw_metadata: z.record(z.string(), z.unknown()).default({}),
  })
  .superRefine((value, ctx) => {
    if (!value.source_url?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "Trend requires a source URL.",
        path: ["source_url"],
      });
    }
    if (Number.isNaN(value.published_at.getTime())) {
      ctx.addIssue({
        code: "custom",
        message: "Trend requires a valid published date.",
        path: ["published_at"],
      });
    }
  });

export type NormalizedTrendDraft = z.infer<typeof normalizedTrendDraftSchema>;

export const saveInspirationSchema = z.object({
  trend_id: z.uuid(),
  video_id: z.uuid().optional(),
  notes: z.string().trim().max(400).optional(),
});

export const unsaveInspirationSchema = z.object({
  trend_id: z.uuid(),
});

export type SaveInspiration = z.infer<typeof saveInspirationSchema>;
