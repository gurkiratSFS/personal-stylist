import {
  toUserFacingColorErrorDetails,
  toUserFacingColorUnavailableMessage,
} from "@/lib/color/errors";

describe("color errors", () => {
  it("maps missing_key to unavailable copy", () => {
    const details = toUserFacingColorErrorDetails("missing_key");
    expect(details.retryable).toBe(false);
    expect(details.message).toBe(toUserFacingColorUnavailableMessage());
  });

  it("maps consent_denied to retryable account-terms copy", () => {
    const details = toUserFacingColorErrorDetails("consent_denied");
    expect(details.retryable).toBe(true);
    expect(details.message).toMatch(/Terms/i);
  });

  it("maps invalid_model_response as retryable", () => {
    const details = toUserFacingColorErrorDetails("invalid_model_response");
    expect(details.retryable).toBe(true);
    expect(details.message).toMatch(/validate/i);
  });

  it("hides provider names from raw errors", () => {
    const details = toUserFacingColorErrorDetails(
      "Gemini models/gemini-x failed with API key",
    );
    expect(details.message).not.toMatch(/gemini/i);
    expect(details.message).not.toMatch(/api key/i);
  });
});
