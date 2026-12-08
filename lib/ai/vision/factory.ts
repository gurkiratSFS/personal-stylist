import { createGeminiAnalyzer } from "@/lib/ai/vision/gemini";
import { createGrokAnalyzer } from "@/lib/ai/vision/grok";
import type { VisionAnalyzerResult } from "@/lib/ai/vision/provider";
import {
  getGeminiApiKey,
  getGeminiModel,
  getVisionProvider,
  getXaiApiKey,
  getXaiModel,
} from "@/lib/env";

export function getVisionAnalyzer(
  source: Record<string, string | undefined> = process.env,
): VisionAnalyzerResult {
  const provider = getVisionProvider(source);

  if (provider === "gemini") {
    const apiKey = getGeminiApiKey(source);
    if (!apiKey) {
      return { ok: false, reason: "missing_key" };
    }
    return {
      ok: true,
      analyzer: createGeminiAnalyzer({
        apiKey,
        model: getGeminiModel(source),
      }),
    };
  }

  const apiKey = getXaiApiKey(source);
  if (!apiKey) {
    return { ok: false, reason: "missing_key" };
  }

  return {
    ok: true,
    analyzer: createGrokAnalyzer({
      apiKey,
      model: getXaiModel(source),
    }),
  };
}

export function isVisionConfigured(
  source: Record<string, string | undefined> = process.env,
) {
  return getVisionAnalyzer(source).ok;
}
