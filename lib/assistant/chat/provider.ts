import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createXai } from "@ai-sdk/xai";

import {
  getChatProvider,
  getGeminiApiKey,
  getGeminiChatModel,
  getXaiApiKey,
  getXaiChatModel,
  isChatConfigured,
} from "@/lib/env";

export function getChatModel(
  source: Record<string, string | undefined> = process.env,
) {
  const provider = getChatProvider(source);

  if (provider === "gemini") {
    const apiKey = getGeminiApiKey(source);
    if (!apiKey) return null;
    const google = createGoogleGenerativeAI({ apiKey });
    return google(getGeminiChatModel(source));
  }

  const apiKey = getXaiApiKey(source);
  if (!apiKey) return null;
  const xai = createXai({ apiKey });
  return xai(getXaiChatModel(source));
}

export { isChatConfigured, getChatProvider };
