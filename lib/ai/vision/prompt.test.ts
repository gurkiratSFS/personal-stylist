import {
  buildGenerateCombinationsUserPrompt,
  buildOutfitUserPrompt,
  styleContextBits,
} from "@/lib/ai/vision/prompt";

describe("styleContextBits color injection", () => {
  it("includes undertone and palette when present", () => {
    const bits = styleContextBits({
      summary: "Minimal casual",
      colorUndertone: "warm",
      colorPaletteNames: ["Camel", "Olive", "Ivory"],
    });
    expect(bits).toContain("Personal color undertone: warm");
    expect(bits).toContain("Recommended clothing palette: Camel, Olive, Ivory");
  });

  it("omits color lines when absent", () => {
    const bits = styleContextBits({ preferred_styles: ["minimal"] });
    expect(bits).not.toContain("Personal color undertone");
    expect(bits).not.toContain("Recommended clothing palette");
  });
});

describe("outfit and combo prompts", () => {
  it("passes color context into outfit analysis prompt", () => {
    const prompt = buildOutfitUserPrompt({
      imageUrl: "https://example.com/look.jpg",
      feedbackDepth: "detailed",
      styleContext: {
        colorUndertone: "cool",
        colorPaletteNames: ["Navy", "Soft pink"],
      },
    });
    expect(prompt).toContain("Personal color undertone: cool");
    expect(prompt).toContain("Navy, Soft pink");
  });

  it("passes color context into combination generation prompt", () => {
    const prompt = buildGenerateCombinationsUserPrompt({
      count: 2,
      occasion: "casual",
      items: [
        {
          id: "a",
          name: "Tee",
          category: "t_shirts",
          color: "white",
          brand: null,
          attributes: [],
        },
        {
          id: "b",
          name: "Jeans",
          category: "jeans",
          color: "blue",
          brand: null,
          attributes: [],
        },
      ],
      styleContext: {
        colorUndertone: "neutral",
        colorPaletteNames: ["Charcoal"],
      },
    });
    expect(prompt).toContain("Personal color undertone: neutral");
    expect(prompt).toContain("Charcoal");
  });
});
