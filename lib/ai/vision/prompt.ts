import type {
  CategorizeItemInput,
  ColorVisionInput,
  CompareVisionInput,
  FollowUpVisionInput,
  GenerateCombinationsVisionInput,
  GroomingPreviewInput,
  GroomingVisionInput,
  OutfitVisionInput,
} from "@/lib/ai/vision/provider";
import { OUTFIT_CATEGORY_VALUES } from "@/lib/outfits/options";
import { WARDROBE_CATEGORY_VALUES } from "@/lib/wardrobe/options";

export const STYLING_SYSTEM_PROMPT = `You are a professional personal stylist giving a transparent styling assessment.

Hard rules:
- Score styling only. Never judge attractiveness, body shape, weight, age, gender presentation, ethnicity, skin condition, or personal worth.
- Never invent clothing that is not visible. Use "not_visible" language in reasons when footwear or accessories cannot be seen, and lower confidence.
- Do not give medical, dermatological, or diagnostic advice.
- Be specific, kind, and actionable. Prefer concrete swaps over vague praise.
- Return JSON only that matches the requested schema.`;

export const COLOR_SYSTEM_RULES = `Personal color analysis rules:
- Estimate clothing undertone only from visible facial coloring characteristics in the photo (relative warmth/coolness of skin cast under typical lighting).
- Never label ethnicity, race, medical conditions, dermatology, aging, or attractiveness.
- Never invent clinical diagnoses. This is a styling palette estimate only.
- Prefer honest lower confidence when lighting is harsh, filtered, or unclear.`;

export function buildOutfitUserPrompt(input: OutfitVisionInput) {
  const categories = OUTFIT_CATEGORY_VALUES.join(", ");
  const styleBits = input.styleContext
    ? [
        input.styleContext.summary
          ? `Style DNA summary: ${input.styleContext.summary}`
          : null,
        input.styleContext.preferred_styles?.length
          ? `Preferred styles: ${input.styleContext.preferred_styles.join(", ")}`
          : null,
        input.styleContext.fashion_categories?.length
          ? `Fashion categories: ${input.styleContext.fashion_categories.join(", ")}`
          : null,
        input.styleContext.budget_band
          ? `Budget band: ${input.styleContext.budget_band}`
          : null,
        input.styleContext.climate
          ? `Climate: ${input.styleContext.climate}`
          : null,
        input.styleContext.lifestyle
          ? `Lifestyle: ${input.styleContext.lifestyle}`
          : null,
        input.styleContext.favorite_colors?.length
          ? `Favorite colors: ${input.styleContext.favorite_colors.join(", ")}`
          : null,
        input.styleContext.disliked_colors?.length
          ? `Disliked colors: ${input.styleContext.disliked_colors.join(", ")}`
          : null,
        input.styleContext.fit_preferences?.length
          ? `Fit preferences: ${input.styleContext.fit_preferences.join(", ")}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "No style profile context provided.";

  const depthGuidance =
    input.feedbackDepth === "casual"
      ? "Keep the summary short and conversational. Still fill every category."
      : input.feedbackDepth === "improvement"
        ? "Emphasize concrete improvements and suggested swaps."
        : "Provide balanced detail across every category.";

  return `Analyze this outfit photo.

Feedback depth: ${input.feedbackDepth}
${depthGuidance}
Stated occasion: ${input.occasion ?? "unspecified"}

User context:
${styleBits}

Required categories (exactly these, no extras, no trend relevance): ${categories}

Respond with JSON:
{
  "overall_score": number 0-10,
  "occasion": one of casual|smart_casual|business|formal|date|party|athletic|travel|other|unknown,
  "summary": string,
  "categories": [{ "name": category, "score": 0-10, "reason": string }],
  "strengths": string[],
  "improvements": string[],
  "suggested_items": string[],
  "confidence": low|medium|high
}`;
}

export function buildFollowUpUserPrompt(input: FollowUpVisionInput) {
  return `The user has a prior outfit analysis and a follow-up question.

Prior summary: ${input.priorSummary}
Prior strengths: ${input.priorStrengths.join("; ") || "none"}
Prior improvements: ${input.priorImprovements.join("; ") || "none"}

Follow-up question: ${input.question}

Answer only about styling visible in the image. Respond with JSON: { "answer": string }`;
}

export function buildCompareUserPrompt(input: CompareVisionInput) {
  const styleBits = input.styleContext?.summary
    ? `Style DNA summary: ${input.styleContext.summary}`
    : "No style profile context provided.";

  return `Compare two outfit photos for the same person.

Outfit A occasion: ${input.occasionA ?? "unspecified"}
Outfit B occasion: ${input.occasionB ?? "unspecified"}
${styleBits}

Respond with JSON:
{
  "summary": string,
  "prefer": "a" | "b" | "tie",
  "reasons": string[]
}

Judge styling only. Never judge attractiveness or personal worth.`;
}

function styleContextBits(
  styleContext: CategorizeItemInput["styleContext"] | undefined,
) {
  if (!styleContext) return "No style profile context provided.";
  return [
    styleContext.summary
      ? `Style DNA summary: ${styleContext.summary}`
      : null,
    styleContext.preferred_styles?.length
      ? `Preferred styles: ${styleContext.preferred_styles.join(", ")}`
      : null,
    styleContext.fashion_categories?.length
      ? `Fashion categories: ${styleContext.fashion_categories.join(", ")}`
      : null,
    styleContext.favorite_colors?.length
      ? `Favorite colors: ${styleContext.favorite_colors.join(", ")}`
      : null,
    styleContext.disliked_colors?.length
      ? `Disliked colors: ${styleContext.disliked_colors.join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join("\n") || "No style profile context provided.";
}

export function buildCategorizeItemUserPrompt(input: CategorizeItemInput) {
  const categories = WARDROBE_CATEGORY_VALUES.join(", ");
  return `Categorize this single clothing item photo for a digital wardrobe.

User context:
${styleContextBits(input.styleContext)}

Allowed categories (pick exactly one): ${categories}

Respond with JSON:
{
  "name": short item name,
  "category": one of the allowed categories,
  "color": primary color,
  "brand": brand if visible else null,
  "attributes": [{ "key": string, "value": string }]
}

Do not invent brands that are not readable. Attributes may include pattern, season, or material when clear.`;
}

export function buildGenerateCombinationsUserPrompt(
  input: GenerateCombinationsVisionInput,
) {
  const catalog = input.items
    .map((item) => {
      const attrs =
        item.attributes?.map((a) => `${a.key}=${a.value}`).join("; ") || "none";
      return `- id=${item.id}; name=${item.name ?? "unnamed"}; category=${item.category ?? "unknown"}; color=${item.color ?? "unknown"}; brand=${item.brand ?? "unknown"}; attrs=${attrs}`;
    })
    .join("\n");

  return `Create ${input.count} outfit combinations using ONLY the wardrobe items listed below.

Occasion focus: ${input.occasion ?? "unspecified"}

User context:
${styleContextBits(input.styleContext)}

Wardrobe catalog:
${catalog}

Rules:
- Every item_ids value MUST be an id from the catalog. Never invent ids.
- Each combination needs at least 2 items and should be wearable as a look.
- Prefer variety across the ${input.count} combinations.
- Styling only — no body or worth judgments.

Respond with JSON:
{
  "combinations": [
    {
      "title": string,
      "occasion": casual|smart_casual|business|formal|date|party|athletic|travel|other|unknown,
      "rationale": string,
      "item_ids": string[]
    }
  ]
}`;
}

export function buildColorAnalysisUserPrompt(input: ColorVisionInput) {
  return `${COLOR_SYSTEM_RULES}

Estimate a personal clothing color profile from this face photo.

User context:
${styleContextBits(input.styleContext)}

Respond with JSON:
{
  "undertone": "warm" | "cool" | "neutral",
  "confidence": "low" | "medium" | "high",
  "summary": short styling-facing explanation of the estimate (no medical or ethnicity language),
  "palette": [
    {
      "name": color name,
      "hex": "#RRGGBB",
      "role": "best" | "good" | "neutral" | "accent" | "avoid",
      "note": optional short tip
    }
  ],
  "clothing_tips": string[]
}

Provide 4–12 palette swatches useful for clothing. Use "avoid" only for colors that typically clash for this estimate, framed as “use sparingly”.`;
}

export const GROOMING_SYSTEM_RULES = `Grooming studio rules:
- Suggest hairstyles, beard styles when relevant, and basic care routines for styling only.
- Never diagnose medical or dermatological conditions. Never discuss disease, infection, prescription treatment, or clinical severity.
- Never judge attractiveness, ethnicity, age in a demeaning way, or personal worth.
- Prefer honest lower confidence when the photo is blurry, filtered, or poorly lit.
- Exactly one suggestion must have is_hero_candidate true (best overall pick for a simulation preview).`;

export function buildGroomingSuggestUserPrompt(input: GroomingVisionInput) {
  const appearance = input.appearanceContext;
  const appearanceBits = appearance
    ? [
        appearance.hair_type ? `Hair type preference: ${appearance.hair_type}` : null,
        appearance.preferred_hairstyles?.length
          ? `Preferred hairstyles: ${appearance.preferred_hairstyles.join(", ")}`
          : null,
        appearance.grooming_preferences?.length
          ? `Grooming preferences: ${appearance.grooming_preferences.join(", ")}`
          : null,
        appearance.gender_presentation
          ? `Shopping / presentation preference: ${appearance.gender_presentation}`
          : null,
        appearance.grooming_notes
          ? `Grooming notes: ${appearance.grooming_notes}`
          : null,
        appearance.undertone ? `Color undertone context: ${appearance.undertone}` : null,
      ]
        .filter(Boolean)
        .join("\n")
    : "No appearance preferences on file.";

  return `${GROOMING_SYSTEM_RULES}

Analyze this clear face photo and produce grooming guidance.

User style context:
${styleContextBits(input.styleContext)}

Appearance context:
${appearanceBits}

Respond with JSON matching:
{
  "summary": string,
  "confidence": "low" | "medium" | "high",
  "barber_card": {
    "ask_for": string[],
    "clipper_notes": optional string,
    "maintenance": string
  },
  "suggestions": [
    {
      "rank": number,
      "kind": "hair" | "beard" | "combined",
      "title": string,
      "rationale": string,
      "is_hero_candidate": boolean,
      "hair": optional { "length": "buzz"|"short"|"medium"|"long", "cut": string, "fringe"?: string, "layering"?: string, "fade_or_taper"?: string, "maintenance": string },
      "beard": optional { "style": string, "shape"?: string, "trim"?: string, "maintenance": string }
    }
  ],
  "routines": [
    {
      "title": string,
      "category": "skincare" | "haircare" | "grooming",
      "disclaimer": string (must say guidance only / not medical advice),
      "items": [{ "step_order": number, "instruction": string, "frequency"?: string }]
    }
  ]
}

Provide 2–5 suggestions and at least one routine with one or more steps. Include beard only when facial hair is relevant. Routine copy must stay non-diagnostic.
Omit optional fields instead of returning null. hair.length must be exactly one of: buzz, short, medium, long.
Use kind "combined" only when both hair and beard objects are present; otherwise use "hair" or "beard" to match the objects you include.
Exactly one suggestion must set is_hero_candidate to true.`;
}

export function buildGroomingPreviewUserPrompt(input: GroomingPreviewInput) {
  return `Create a high-quality photorealistic hairstyle / grooming simulation based on the attached face photo.

Hard rules:
- Keep the same person recognizable: face identity, skin tone, facial structure, and expression must stay consistent.
- Change only hair and/or beard according to the request.
- Do not add text overlays, watermarks, or beauty filters that reshape the face.
- This is a labeled simulation for styling inspiration, not a medical or identity claim.

Style to apply:
Title: ${input.title}
Kind: ${input.kind}
Rationale: ${input.rationale}
Hair JSON: ${JSON.stringify(input.hair ?? null)}
Beard JSON: ${JSON.stringify(input.beard ?? null)}

Return a single edited image of the person with the requested grooming applied.`;
}
