import { z } from "zod";

import { assertNonDiagnosticCopy } from "@/lib/grooming/errors";
import {
  GROOMING_CONFIDENCE,
  GROOMING_ROUTINE_CATEGORIES,
  GROOMING_SUGGESTION_KINDS,
  HAIR_LENGTHS,
  optionValues,
} from "@/lib/grooming/options";

const confidence = z.enum(
  optionValues(GROOMING_CONFIDENCE) as [string, ...string[]],
);
const kind = z.enum(
  optionValues(GROOMING_SUGGESTION_KINDS) as [string, ...string[]],
);
const routineCategory = z.enum(
  optionValues(GROOMING_ROUTINE_CATEGORIES) as [string, ...string[]],
);
const hairLengthValues = optionValues(HAIR_LENGTHS) as [string, ...string[]];

/** Gemini often returns null for optional fields; treat as omitted. */
const optionalText = (max: number) =>
  z
    .union([z.string(), z.null()])
    .optional()
    .transform((value) => {
      if (value == null) return undefined;
      const trimmed = value.trim();
      return trimmed.length ? trimmed.slice(0, max) : undefined;
    });

const nonDiagnosticText = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .superRefine((value, ctx) => {
      try {
        assertNonDiagnosticCopy(value);
      } catch (error) {
        ctx.addIssue({
          code: "custom",
          message:
            error instanceof Error
              ? error.message
              : "Guidance must not diagnose medical conditions.",
        });
      }
    });

const hairLength = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const normalized = value.trim().toLowerCase().replace(/\s+/g, "_");
  if (hairLengthValues.includes(normalized as (typeof hairLengthValues)[number])) {
    return normalized;
  }
  if (normalized.includes("buzz") || normalized.includes("crop_close")) {
    return "buzz";
  }
  if (
    normalized.includes("long") ||
    normalized.includes("shoulder") ||
    normalized.includes("past_")
  ) {
    return "long";
  }
  if (
    normalized.includes("medium") ||
    normalized.includes("mid") ||
    normalized.includes("collar")
  ) {
    return "medium";
  }
  return "short";
}, z.enum(hairLengthValues));

export const hairSuggestionSchema = z
  .object({
    length: hairLength,
    cut: z.string().trim().min(1).max(80),
    fringe: optionalText(80),
    layering: optionalText(120),
    fade_or_taper: optionalText(120),
    maintenance: nonDiagnosticText(240),
  })
  .passthrough();

export const beardSuggestionSchema = z
  .object({
    style: z.string().trim().min(1).max(80),
    shape: optionalText(80),
    trim: optionalText(120),
    maintenance: nonDiagnosticText(240),
  })
  .passthrough();

export const barberCardSchema = z
  .object({
    ask_for: z
      .array(z.string().trim().min(1).max(160))
      .min(1)
      .max(8)
      .transform((items) => items.filter(Boolean).slice(0, 8)),
    clipper_notes: optionalText(240),
    maintenance: nonDiagnosticText(240),
  })
  .passthrough();

const optionalHair = z.preprocess(
  (value) => (value == null ? undefined : value),
  hairSuggestionSchema.optional(),
);
const optionalBeard = z.preprocess(
  (value) => (value == null ? undefined : value),
  beardSuggestionSchema.optional(),
);

export const groomingSuggestionSchema = z
  .object({
    rank: z.coerce.number().int().min(1).max(8),
    kind,
    title: z.string().trim().min(1).max(100),
    rationale: nonDiagnosticText(400),
    hair: optionalHair,
    beard: optionalBeard,
    is_hero_candidate: z.coerce.boolean(),
  })
  .passthrough()
  .superRefine((value, ctx) => {
    if (value.kind === "hair" && !value.hair) {
      ctx.addIssue({
        code: "custom",
        message: "Hair suggestions need hair details.",
      });
    }
    if (value.kind === "beard" && !value.beard) {
      ctx.addIssue({
        code: "custom",
        message: "Beard suggestions need beard details.",
      });
    }
    if (value.kind === "combined" && (!value.hair || !value.beard)) {
      ctx.addIssue({
        code: "custom",
        message: "Combined suggestions need hair and beard details.",
      });
    }
  });

export const groomingRoutineItemSchema = z
  .object({
    step_order: z.coerce.number().int().min(1).max(12),
    instruction: nonDiagnosticText(320),
    frequency: optionalText(80),
  })
  .passthrough();

export const groomingRoutineSchema = z
  .object({
    title: z.string().trim().min(1).max(100),
    category: routineCategory,
    disclaimer: nonDiagnosticText(320),
    items: z.array(groomingRoutineItemSchema).min(1).max(10),
  })
  .passthrough();

export const groomingSuggestReportSchema = z
  .object({
    summary: nonDiagnosticText(600),
    confidence,
    barber_card: barberCardSchema,
    suggestions: z.array(groomingSuggestionSchema).min(1).max(6),
    routines: z.array(groomingRoutineSchema).min(1).max(4),
  })
  .passthrough()
  .superRefine((value, ctx) => {
    const heroes = value.suggestions.filter((s) => s.is_hero_candidate);
    if (heroes.length !== 1) {
      ctx.addIssue({
        code: "custom",
        message: "Exactly one suggestion must be the hero candidate.",
      });
    }
  });

export type GroomingSuggestReport = z.infer<typeof groomingSuggestReportSchema>;

function hasDetailObject(value: unknown): boolean {
  return Boolean(value) && typeof value === "object";
}

/** Align kind with which detail objects Gemini actually returned. */
function coerceSuggestionKind(
  suggestion: Record<string, unknown>,
): Record<string, unknown> | null {
  const hasHair = hasDetailObject(suggestion.hair);
  const hasBeard = hasDetailObject(suggestion.beard);
  let kind =
    typeof suggestion.kind === "string" ? suggestion.kind.trim().toLowerCase() : "";

  if (hasHair && hasBeard) {
    kind = "combined";
  } else if (hasHair) {
    kind = "hair";
  } else if (hasBeard) {
    kind = "beard";
  } else {
    return null;
  }

  return { ...suggestion, kind };
}

/**
 * Soften Gemini payloads before Zod: null optionals, hero fix-up, kind coercion.
 */
export function normalizeGroomingSuggestPayload(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const input = raw as Record<string, unknown>;

  const suggestions = Array.isArray(input.suggestions)
    ? input.suggestions
        .map((entry, index) => {
          if (!entry || typeof entry !== "object") return null;
          const suggestion = { ...(entry as Record<string, unknown>) };
          if (suggestion.hair == null) delete suggestion.hair;
          if (suggestion.beard == null) delete suggestion.beard;
          if (typeof suggestion.rank !== "number") {
            suggestion.rank = index + 1;
          }
          return coerceSuggestionKind(suggestion);
        })
        .filter((entry): entry is Record<string, unknown> => entry != null)
        .map((entry, index) => ({ ...entry, rank: index + 1 }))
    : input.suggestions;

  let normalizedSuggestions = suggestions;
  if (Array.isArray(suggestions)) {
    const heroCount = suggestions.filter(
      (entry) =>
        entry &&
        typeof entry === "object" &&
        Boolean((entry as { is_hero_candidate?: unknown }).is_hero_candidate),
    ).length;

    if (heroCount !== 1 && suggestions.length > 0) {
      normalizedSuggestions = suggestions.map((entry, index) => {
        if (!entry || typeof entry !== "object") return entry;
        return {
          ...(entry as Record<string, unknown>),
          is_hero_candidate: index === 0,
        };
      });
    }
  }

  const barber =
    input.barber_card && typeof input.barber_card === "object"
      ? { ...(input.barber_card as Record<string, unknown>) }
      : input.barber_card;
  if (barber && typeof barber === "object" && "clipper_notes" in barber) {
    if ((barber as { clipper_notes?: unknown }).clipper_notes == null) {
      delete (barber as { clipper_notes?: unknown }).clipper_notes;
    }
  }

  const defaultRoutine = {
    title: "Simple upkeep",
    category: "grooming",
    disclaimer:
      "General styling guidance only — not medical or dermatological advice.",
    items: [
      {
        step_order: 1,
        instruction:
          "Keep hair and facial hair clean, then tidy edges every few days to hold the shape.",
        frequency: "As needed",
      },
    ],
  };

  let routines = Array.isArray(input.routines)
    ? input.routines
        .map((routine) => {
          if (!routine || typeof routine !== "object") return null;
          const next = { ...(routine as Record<string, unknown>) };
          if (Array.isArray(next.items)) {
            next.items = next.items
              .map((item) => {
                if (!item || typeof item !== "object") return null;
                const step = { ...(item as Record<string, unknown>) };
                if (step.frequency == null) delete step.frequency;
                if (
                  typeof step.instruction === "string" &&
                  step.instruction.length > 320
                ) {
                  step.instruction = step.instruction.slice(0, 320);
                }
                if (
                  typeof step.instruction !== "string" ||
                  !step.instruction.trim()
                ) {
                  return null;
                }
                return step;
              })
              .filter((item): item is Record<string, unknown> => item != null);
          }
          if (!Array.isArray(next.items) || next.items.length === 0) {
            return null;
          }
          if (
            typeof next.disclaimer !== "string" ||
            !next.disclaimer.trim()
          ) {
            next.disclaimer =
              "General styling guidance only — not medical or dermatological advice.";
          }
          if (typeof next.title !== "string" || !next.title.trim()) {
            next.title = "Upkeep routine";
          }
          if (typeof next.category !== "string" || !next.category.trim()) {
            next.category = "grooming";
          }
          return next;
        })
        .filter((routine): routine is Record<string, unknown> => routine != null)
    : [];

  if (routines.length === 0) {
    routines = [defaultRoutine];
  }

  const summary =
    typeof input.summary === "string" && input.summary.length > 600
      ? input.summary.slice(0, 600)
      : input.summary;

  return {
    ...input,
    summary,
    barber_card: barber,
    suggestions: normalizedSuggestions,
    routines,
  };
}

export function parseGroomingSuggestReport(raw: unknown): GroomingSuggestReport {
  return groomingSuggestReportSchema.parse(normalizeGroomingSuggestPayload(raw));
}

export const startGroomingSuggestSchema = z
  .object({
    photo_id: z.uuid().optional(),
    storage_path: z.string().min(3).max(512).optional(),
    consent_ai_processing: z.literal(true),
  })
  .refine((value) => Boolean(value.photo_id || value.storage_path), {
    message: "Choose a vault photo or upload a new one.",
  });

export type StartGroomingSuggest = z.infer<typeof startGroomingSuggestSchema>;

export const startGroomingPreviewSchema = z.object({
  suggestion_id: z.uuid(),
});

export type StartGroomingPreview = z.infer<typeof startGroomingPreviewSchema>;

export { confidence, kind, routineCategory };
