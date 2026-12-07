import { z } from "zod";

import {
  COLOR_CONFIDENCE,
  COLOR_OCCASIONS,
  COLOR_UNDERTONES,
  GARMENT_SEED_COLORS,
  PALETTE_ROLES,
  optionValues,
} from "@/lib/color/options";

const undertone = z.enum(
  optionValues(COLOR_UNDERTONES) as [string, ...string[]],
);
const confidence = z.enum(
  optionValues(COLOR_CONFIDENCE) as [string, ...string[]],
);
const paletteRole = z.enum(
  optionValues(PALETTE_ROLES) as [string, ...string[]],
);
const occasion = z.enum(
  optionValues(COLOR_OCCASIONS) as [string, ...string[]],
);
const garmentSeed = z.enum(
  optionValues(GARMENT_SEED_COLORS) as [string, ...string[]],
);

export const paletteSwatchSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    hex: z
      .string()
      .trim()
      .regex(/^#[0-9A-Fa-f]{6}$/, "Use a #RRGGBB hex color."),
    role: paletteRole,
    note: z.string().trim().max(240).optional(),
  })
  .strict();

export type PaletteSwatch = z.infer<typeof paletteSwatchSchema>;

export const colorAnalysisReportSchema = z
  .object({
    undertone: undertone,
    confidence,
    summary: z.string().trim().min(1).max(600),
    palette: z.array(paletteSwatchSchema).min(4).max(12),
    clothing_tips: z.array(z.string().trim().min(1).max(240)).min(1).max(6),
  })
  .strict();

export type ColorAnalysisReport = z.infer<typeof colorAnalysisReportSchema>;

export const startColorAnalysisSchema = z
  .object({
    photo_id: z.uuid().optional(),
    storage_path: z.string().min(3).max(512).optional(),
    consent_ai_processing: z.literal(true),
  })
  .refine((value) => Boolean(value.photo_id || value.storage_path), {
    message: "Choose a vault photo or upload a new one.",
  });

export type StartColorAnalysis = z.infer<typeof startColorAnalysisSchema>;

export const colorCorrectionSchema = z.object({
  undertone_override: undertone.nullable().optional(),
  palette_override: z.array(paletteSwatchSchema).min(1).max(12).nullable().optional(),
  notes: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((value) => value || undefined),
});

export type ColorCorrection = z.infer<typeof colorCorrectionSchema>;

export const garmentSuggestSchema = z.object({
  seed_color: garmentSeed,
  occasion: occasion.optional(),
});

export type GarmentSuggestInput = z.infer<typeof garmentSuggestSchema>;

export { undertone, confidence, occasion, garmentSeed };
