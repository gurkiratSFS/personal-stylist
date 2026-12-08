import { createGrokImageGenerator } from "@/lib/ai/vision/grok-image";
import { buildGroomingPreviewUserPrompt } from "@/lib/ai/vision/prompt";
import type {
  GroomingImageGenerator,
  GroomingPreviewInput,
} from "@/lib/ai/vision/provider";
import {
  getGeminiApiKey,
  getGeminiImageModel,
  getVisionProvider,
  getXaiApiKey,
  getXaiImageModel,
} from "@/lib/env";

type GeminiConfig = {
  apiKey: string;
  model: string;
  fetchImpl?: typeof fetch;
};

type GeminiPart = {
  text?: string;
  inlineData?: { mimeType: string; data: string };
};

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: GeminiPart[] };
  }>;
  error?: { message?: string };
};

function redactKey(message: string, apiKey: string) {
  return message.split(apiKey).join("[REDACTED]");
}

async function imageUrlToInlineData(
  imageUrl: string,
  fetchImpl: typeof fetch,
) {
  const response = await fetchImpl(imageUrl);
  if (!response.ok) {
    throw new Error(`Could not load face image (${response.status}).`);
  }
  const mimeType = response.headers.get("content-type") || "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return {
    mimeType: mimeType.split(";")[0] || "image/jpeg",
    data: buffer.toString("base64"),
  };
}

export function createGeminiImageGenerator(
  config: GeminiConfig,
): GroomingImageGenerator {
  const fetchImpl: typeof fetch =
    config.fetchImpl ??
    ((input, init) => {
      if (typeof globalThis.fetch !== "function") {
        throw new Error("fetch is not available in this runtime.");
      }
      return globalThis.fetch(input, init);
    });

  return {
    id: "gemini-image",
    model: config.model,
    async generateGroomingPreview(input: GroomingPreviewInput) {
      const source = await imageUrlToInlineData(input.imageUrl, fetchImpl);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent?key=${config.apiKey}`;

      const body = {
        contents: [
          {
            role: "user",
            parts: [
              { text: buildGroomingPreviewUserPrompt(input) },
              { inlineData: { mimeType: source.mimeType, data: source.data } },
            ],
          },
        ],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          temperature: 0.4,
        },
      };

      let response: Response;
      try {
        response = await fetchImpl(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Gemini image request failed.";
        throw new Error(redactKey(message, config.apiKey));
      }

      const rawText = await response.text();
      let parsed: GeminiResponse;
      try {
        parsed = JSON.parse(rawText) as GeminiResponse;
      } catch {
        throw new Error(
          redactKey(
            `Gemini image returned non-JSON (${response.status}): ${rawText.slice(0, 200)}`,
            config.apiKey,
          ),
        );
      }

      if (!response.ok) {
        throw new Error(
          redactKey(
            parsed.error?.message ||
              `Gemini image request failed (${response.status}).`,
            config.apiKey,
          ),
        );
      }

      const imagePart = parsed.candidates?.[0]?.content?.parts?.find(
        (part) => part.inlineData?.data,
      );
      if (!imagePart?.inlineData?.data) {
        throw new Error("Gemini did not return a preview image.");
      }

      return {
        mimeType: imagePart.inlineData.mimeType || "image/png",
        bytes: Buffer.from(imagePart.inlineData.data, "base64"),
      };
    },
  };
}

export type GroomingImageGeneratorResult =
  | { ok: true; generator: GroomingImageGenerator }
  | { ok: false; reason: "missing_key" };

export function getGroomingImageGenerator(
  source: Record<string, string | undefined> = process.env,
): GroomingImageGeneratorResult {
  const provider = getVisionProvider(source);

  if (provider === "gemini") {
    const apiKey = getGeminiApiKey(source);
    if (!apiKey) return { ok: false, reason: "missing_key" };
    return {
      ok: true,
      generator: createGeminiImageGenerator({
        apiKey,
        model: getGeminiImageModel(source),
      }),
    };
  }

  const apiKey = getXaiApiKey(source);
  if (!apiKey) return { ok: false, reason: "missing_key" };
  return {
    ok: true,
    generator: createGrokImageGenerator({
      apiKey,
      model: getXaiImageModel(source),
    }),
  };
}

export function isGroomingImageConfigured(
  source: Record<string, string | undefined> = process.env,
) {
  return getGroomingImageGenerator(source).ok;
}
