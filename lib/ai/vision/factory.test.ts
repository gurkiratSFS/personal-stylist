import { getVisionAnalyzer, isVisionConfigured } from "@/lib/ai/vision/factory";

describe("getVisionAnalyzer", () => {
  it("defaults to grok and returns missing_key when XAI_API_KEY is absent", () => {
    expect(
      getVisionAnalyzer({
        VISION_PROVIDER: "grok",
        XAI_API_KEY: "",
      }),
    ).toEqual({ ok: false, reason: "missing_key" });
    expect(
      isVisionConfigured({
        VISION_PROVIDER: "grok",
        XAI_API_KEY: "",
      }),
    ).toBe(false);
  });

  it("returns a grok analyzer when the xAI key is present", () => {
    const result = getVisionAnalyzer({
      VISION_PROVIDER: "grok",
      XAI_API_KEY: "xai-test-key",
      XAI_MODEL: "grok-2-vision-1212",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.analyzer.id).toBe("grok");
      expect(result.analyzer.model).toBe("grok-2-vision-1212");
    }
  });

  it("returns a gemini analyzer when provider is gemini and key is present", () => {
    const result = getVisionAnalyzer({
      VISION_PROVIDER: "gemini",
      GOOGLE_GEMINI_API_KEY: "test-key",
      GEMINI_MODEL: "gemini-3.5-flash",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.analyzer.id).toBe("gemini");
      expect(result.analyzer.model).toBe("gemini-3.5-flash");
    }
  });

  it("ignores Gemini key when provider is grok without XAI key", () => {
    expect(
      getVisionAnalyzer({
        VISION_PROVIDER: "grok",
        GOOGLE_GEMINI_API_KEY: "gemini-only",
      }),
    ).toEqual({ ok: false, reason: "missing_key" });
  });
});
