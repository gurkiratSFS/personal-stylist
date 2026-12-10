import {
  toUserFacingAnalysisError,
  toUserFacingAnalysisErrorDetails,
  toUserFacingUnavailableMessage,
} from "@/lib/outfits/errors";

describe("toUserFacingAnalysisError", () => {
  it("hides provider and model leakage", () => {
    expect(
      toUserFacingAnalysisError(
        "This model models/gemini-2.5-flash is no longer available to new users.",
      ),
    ).toBe(toUserFacingUnavailableMessage());
  });

  it("maps high demand to a busy message with retry", () => {
    const details = toUserFacingAnalysisErrorDetails(
      "This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.",
    );
    expect(details.title).toBe("Service is busy");
    expect(details.message).toMatch(/busy/i);
    expect(details.retryable).toBe(true);
  });

  it("maps quota exhaustion to usage-limit copy", () => {
    const details = toUserFacingAnalysisErrorDetails(
      "You exceeded your current quota. RESOURCE_EXHAUSTED",
    );
    expect(details.title).toBe("Temporarily unavailable");
    expect(details.message).toMatch(/usage limit/i);
    expect(details.retryable).toBe(true);
  });

  it("maps Gemini free-tier Failed-after retries to friendly copy", () => {
    const details = toUserFacingAnalysisErrorDetails(
      "Failed after 3 attempts. Last error: AI_APICallError: You exceeded your current quota, please check your plan and billing details. free_tier_requests model: gemini-3.6-flash",
    );
    expect(details.message).toMatch(/usage limit/i);
    expect(details.message).not.toMatch(/gemini|AI_APICallError|free_tier/i);
  });

  it("maps analysis_timed_out to taking-too-long copy", () => {
    const details = toUserFacingAnalysisErrorDetails("analysis_timed_out");
    expect(details.title).toBe("Taking too long");
    expect(details.message).toMatch(/isn’t progressing|unavailable/i);
  });

  it("maps missing_key to unavailable copy", () => {
    expect(toUserFacingAnalysisError("missing_key")).toBe(
      toUserFacingUnavailableMessage(),
    );
  });

  it("keeps consent messaging", () => {
    expect(
      toUserFacingAnalysisError(
        "AI processing consent is required before analysis.",
      ),
    ).toMatch(/consent/i);
  });
});
