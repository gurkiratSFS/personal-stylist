import {
  buildLookPreviewPrompt,
  toUserFacingTryOnError,
} from "@/lib/wardrobe/look-preview";

describe("look preview helpers", () => {
  it("asks for a featureless mannequin without copying a face", () => {
    const prompt = buildLookPreviewPrompt({
      undertone: "warm",
      structure: "170 cm tall",
      presentation: "Masculine-leaning",
      fit: "tailored",
      garmentCount: 2,
      hasReference: true,
    });
    expect(prompt).toMatch(/mannequin/i);
    expect(prompt).toMatch(/Do not reproduce a face/i);
  });

  it("does not map ordinary failures to the generic busy wardrobe copy", () => {
    expect(toUserFacingTryOnError("models/gemini-2.5-flash-image is not found")).toMatch(
      /image model/i,
    );
    expect(toUserFacingTryOnError("Look not found.")).toBe("Look not found.");
    expect(toUserFacingTryOnError("Resource exhausted: quota")).toMatch(/capacity/i);
  });
});
