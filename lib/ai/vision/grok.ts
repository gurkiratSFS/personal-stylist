import {
  STYLING_SYSTEM_PROMPT,
  buildCategorizeItemUserPrompt,
  buildColorAnalysisUserPrompt,
  buildCompareUserPrompt,
  buildFollowUpUserPrompt,
  buildGenerateCombinationsUserPrompt,
  buildGroomingSuggestUserPrompt,
  buildOutfitUserPrompt,
} from "@/lib/ai/vision/prompt";
import type {
  CategorizeItemInput,
  ColorVisionInput,
  CompareVisionInput,
  FollowUpVisionInput,
  GenerateCombinationsVisionInput,
  GroomingVisionInput,
  OutfitVisionInput,
  VisionAnalyzer,
} from "@/lib/ai/vision/provider";
import { OUTFIT_CATEGORY_VALUES } from "@/lib/outfits/options";

type GrokConfig = {
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
};

type InlineImage = { mimeType: string; data: string };

type ChatContentPart =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } };

type GrokChatResponse = {
  choices?: Array<{
    message?: { content?: string | null };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
  error?: { message?: string };
};

const OUTFIT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    overall_score: { type: "number" },
    occasion: { type: "string" },
    summary: { type: "string" },
    categories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          score: { type: "number" },
          reason: { type: "string" },
        },
        required: ["name", "score", "reason"],
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
    suggested_items: { type: "array", items: { type: "string" } },
    confidence: { type: "string" },
  },
  required: [
    "overall_score",
    "occasion",
    "summary",
    "categories",
    "strengths",
    "improvements",
    "suggested_items",
    "confidence",
  ],
} as const;

const FOLLOW_UP_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: { answer: { type: "string" } },
  required: ["answer"],
} as const;

const COMPARE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    prefer: { type: "string" },
    reasons: { type: "array", items: { type: "string" } },
  },
  required: ["summary", "prefer", "reasons"],
} as const;

const CATEGORIZE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    category: { type: "string" },
    color: { type: "string" },
    brand: { type: ["string", "null"] },
    attributes: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          key: { type: "string" },
          value: { type: "string" },
        },
        required: ["key", "value"],
      },
    },
  },
  required: ["name", "category", "color", "brand", "attributes"],
} as const;

const GENERATE_COMBINATIONS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    combinations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          occasion: { type: "string" },
          rationale: { type: "string" },
          item_ids: { type: "array", items: { type: "string" } },
        },
        required: ["title", "occasion", "rationale", "item_ids"],
      },
    },
  },
  required: ["combinations"],
} as const;

const COLOR_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    undertone: { type: "string" },
    confidence: { type: "string" },
    summary: { type: "string" },
    palette: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          name: { type: "string" },
          hex: { type: "string" },
          role: { type: "string" },
          note: { type: ["string", "null"] },
        },
        required: ["name", "hex", "role", "note"],
      },
    },
    clothing_tips: { type: "array", items: { type: "string" } },
  },
  required: ["undertone", "confidence", "summary", "palette", "clothing_tips"],
} as const;

const GROOMING_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    summary: { type: "string" },
    confidence: { type: "string" },
    barber_card: {
      type: "object",
      additionalProperties: false,
      properties: {
        ask_for: { type: "array", items: { type: "string" } },
        clipper_notes: { type: ["string", "null"] },
        maintenance: { type: "string" },
      },
      required: ["ask_for", "clipper_notes", "maintenance"],
    },
    suggestions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          rank: { type: "number" },
          kind: { type: "string" },
          title: { type: "string" },
          rationale: { type: "string" },
          is_hero_candidate: { type: "boolean" },
          hair: {
            anyOf: [
              {
                type: "object",
                additionalProperties: false,
                properties: {
                  length: { type: "string" },
                  cut: { type: "string" },
                  fringe: { type: ["string", "null"] },
                  layering: { type: ["string", "null"] },
                  fade_or_taper: { type: ["string", "null"] },
                  maintenance: { type: "string" },
                },
                required: [
                  "length",
                  "cut",
                  "fringe",
                  "layering",
                  "fade_or_taper",
                  "maintenance",
                ],
              },
              { type: "null" },
            ],
          },
          beard: {
            anyOf: [
              {
                type: "object",
                additionalProperties: false,
                properties: {
                  style: { type: "string" },
                  shape: { type: ["string", "null"] },
                  trim: { type: ["string", "null"] },
                  maintenance: { type: "string" },
                },
                required: ["style", "shape", "trim", "maintenance"],
              },
              { type: "null" },
            ],
          },
        },
        required: [
          "rank",
          "kind",
          "title",
          "rationale",
          "is_hero_candidate",
          "hair",
          "beard",
        ],
      },
    },
    routines: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          title: { type: "string" },
          category: { type: "string" },
          disclaimer: { type: "string" },
          items: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                step_order: { type: "number" },
                instruction: { type: "string" },
                frequency: { type: ["string", "null"] },
              },
              required: ["step_order", "instruction", "frequency"],
            },
          },
        },
        required: ["title", "category", "disclaimer", "items"],
      },
    },
  },
  required: ["summary", "confidence", "barber_card", "suggestions", "routines"],
} as const;

function redactKey(message: string, apiKey: string) {
  return message.split(apiKey).join("[REDACTED]");
}

async function imageUrlToInlineData(
  imageUrl: string,
  fetchImpl: typeof fetch,
) {
  const response = await fetchImpl(imageUrl);
  if (!response.ok) {
    throw new Error(`Could not load outfit image (${response.status}).`);
  }
  const mimeType = response.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType: mimeType.split(";")[0] || "image/jpeg",
    data: buffer.toString("base64"),
  };
}

function toDataUri(image: InlineImage) {
  return `data:${image.mimeType};base64,${image.data}`;
}

async function callGrok(options: {
  apiKey: string;
  model: string;
  fetchImpl: typeof fetch;
  userText: string;
  images: InlineImage[];
  schemaName: string;
  schema: Record<string, unknown>;
}): Promise<{
  payload: unknown;
  usage: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
}> {
  const content: ChatContentPart[] = [
    { type: "text", text: options.userText },
    ...options.images.map((image) => ({
      type: "image_url" as const,
      image_url: { url: toDataUri(image) },
    })),
  ];

  const body = {
    model: options.model,
    temperature: 0.4,
    messages: [
      { role: "system", content: STYLING_SYSTEM_PROMPT },
      { role: "user", content },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: options.schemaName,
        schema: options.schema,
        strict: true,
      },
    },
  };

  let response: Response;
  try {
    response = await options.fetchImpl("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${options.apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Grok request failed.";
    throw new Error(redactKey(message, options.apiKey));
  }

  const rawText = await response.text();
  let parsed: GrokChatResponse;
  try {
    parsed = JSON.parse(rawText) as GrokChatResponse;
  } catch {
    throw new Error(
      redactKey(
        `Grok returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`,
        options.apiKey,
      ),
    );
  }

  if (!response.ok) {
    throw new Error(
      redactKey(
        parsed.error?.message || `Grok request failed (${response.status}).`,
        options.apiKey,
      ),
    );
  }

  const text = parsed.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Grok returned an empty response.");
  }

  try {
    return {
      payload: JSON.parse(text) as unknown,
      usage: {
        promptTokenCount: parsed.usage?.prompt_tokens,
        candidatesTokenCount: parsed.usage?.completion_tokens,
        totalTokenCount: parsed.usage?.total_tokens,
      },
    };
  } catch {
    throw new Error("Grok returned malformed JSON.");
  }
}

export type GrokCallResult = {
  payload: unknown;
  usage?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

export function createGrokAnalyzer(config: GrokConfig): VisionAnalyzer & {
  lastUsage: GrokCallResult["usage"] | null;
} {
  const fetchImpl: typeof fetch =
    config.fetchImpl ??
    ((input, init) => {
      if (typeof globalThis.fetch !== "function") {
        throw new Error("fetch is not available in this runtime.");
      }
      return globalThis.fetch(input, init);
    });
  let lastUsage: GrokCallResult["usage"] | null = null;

  async function run(
    userText: string,
    images: InlineImage[],
    schemaName: string,
    schema: Record<string, unknown>,
  ) {
    const result = await callGrok({
      apiKey: config.apiKey,
      model: config.model,
      fetchImpl,
      userText,
      images,
      schemaName,
      schema,
    });
    lastUsage = result.usage ?? null;
    return result.payload;
  }

  return {
    id: "grok",
    model: config.model,
    get lastUsage() {
      return lastUsage;
    },
    async analyzeOutfit(input: OutfitVisionInput) {
      const image = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      return run(
        `${buildOutfitUserPrompt(input)}\n\nCategories must include exactly: ${OUTFIT_CATEGORY_VALUES.join(", ")}`,
        [image],
        "outfit_analysis",
        OUTFIT_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async answerFollowUp(input: FollowUpVisionInput) {
      const image = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      return run(
        buildFollowUpUserPrompt(input),
        [image],
        "outfit_follow_up",
        FOLLOW_UP_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async compareOutfits(input: CompareVisionInput) {
      const [imageA, imageB] = await Promise.all([
        imageUrlToInlineData(input.imageUrlA, fetchImpl),
        imageUrlToInlineData(input.imageUrlB, fetchImpl),
      ]);
      return run(
        buildCompareUserPrompt(input),
        [imageA, imageB],
        "outfit_compare",
        COMPARE_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async categorizeItem(input: CategorizeItemInput) {
      const image = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      return run(
        buildCategorizeItemUserPrompt(input),
        [image],
        "wardrobe_categorize",
        CATEGORIZE_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async generateCombinations(input: GenerateCombinationsVisionInput) {
      return run(
        buildGenerateCombinationsUserPrompt(input),
        [],
        "wardrobe_combinations",
        GENERATE_COMBINATIONS_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async analyzeColor(input: ColorVisionInput) {
      const image = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      return run(
        buildColorAnalysisUserPrompt(input),
        [image],
        "color_analysis",
        COLOR_SCHEMA as unknown as Record<string, unknown>,
      );
    },
    async suggestGrooming(input: GroomingVisionInput) {
      const image = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      return run(
        buildGroomingSuggestUserPrompt(input),
        [image],
        "grooming_suggestions",
        GROOMING_SCHEMA as unknown as Record<string, unknown>,
      );
    },
  };
}
