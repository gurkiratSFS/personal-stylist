import {
  FRIENDLY_AI_QUOTA,
  toUserFacingAiError,
} from "@/lib/ai/user-facing-errors";

describe("toUserFacingAiError", () => {
  it("maps Gemini free-tier quota exhaustion to friendly copy", () => {
    const raw =
      "Failed after 3 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: gemini-3.6-flash";
    expect(toUserFacingAiError(raw)).toBe(FRIENDLY_AI_QUOTA);
  });

  it("does not leak provider URLs or model names", () => {
    const message = toUserFacingAiError(
      new Error(
        "AI_APICallError: models/gemini-2.5-flash https://ai.dev/rate-limit",
      ),
    );
    expect(message).not.toMatch(/gemini|ai\.dev|AI_APICallError/i);
  });
});
