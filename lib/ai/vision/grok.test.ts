import { createGrokAnalyzer } from "@/lib/ai/vision/grok";
import { outfitAnalysisReportSchema } from "@/lib/outfits/schemas";
import { OUTFIT_CATEGORY_VALUES } from "@/lib/outfits/options";

function validPayload() {
  return {
    overall_score: 8.2,
    occasion: "casual",
    summary: "Clean and balanced.",
    categories: OUTFIT_CATEGORY_VALUES.map((name) => ({
      name,
      score: 8,
      reason: `${name} looks solid`,
    })),
    strengths: ["Balanced proportions"],
    improvements: ["Simplify accessories"],
    suggested_items: ["Minimal watch"],
    confidence: "medium",
  };
}

describe("createGrokAnalyzer", () => {
  it("returns parsed JSON from a successful Grok response", async () => {
    const payload = validPayload();
    const fetchImpl = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("api.x.ai/v1/chat/completions")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              choices: [
                {
                  message: { content: JSON.stringify(payload) },
                },
              ],
              usage: {
                prompt_tokens: 10,
                completion_tokens: 20,
                total_tokens: 30,
              },
            }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => "image/jpeg" },
        arrayBuffer: async () => new ArrayBuffer(8),
      } as unknown as Response;
    });

    const analyzer = createGrokAnalyzer({
      apiKey: "secret-key-abc",
      model: "grok-2-vision-1212",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    const raw = await analyzer.analyzeOutfit({
      imageUrl: "https://example.com/outfit.jpg",
      feedbackDepth: "detailed",
    });

    expect(outfitAnalysisReportSchema.parse(raw).overall_score).toBe(8.2);
    expect(analyzer.id).toBe("grok");
  });

  it("rejects malformed JSON from Grok", async () => {
    const fetchImpl = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("api.x.ai/v1/chat/completions")) {
        return {
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              choices: [{ message: { content: "{not-json" } }],
            }),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        headers: { get: () => "image/jpeg" },
        arrayBuffer: async () => new ArrayBuffer(8),
      } as unknown as Response;
    });

    const analyzer = createGrokAnalyzer({
      apiKey: "secret-key-abc",
      model: "grok-2-vision-1212",
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    await expect(
      analyzer.analyzeOutfit({
        imageUrl: "https://example.com/outfit.jpg",
        feedbackDepth: "detailed",
      }),
    ).rejects.toThrow("Grok returned malformed JSON.");
  });
});
