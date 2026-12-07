import {
  colorAnalysisReportSchema,
  colorCorrectionSchema,
  garmentSuggestSchema,
  startColorAnalysisSchema,
} from "@/lib/color/schemas";

const photoId = "11111111-1111-4111-8111-111111111111";

function validReport() {
  return {
    undertone: "warm",
    confidence: "medium",
    summary: "Visible warmth suggests earthy clothing colors.",
    palette: [
      { name: "Camel", hex: "#c19a6b", role: "best" },
      { name: "Olive", hex: "#6b705c", role: "good" },
      { name: "Cream", hex: "#f3ebe0", role: "neutral" },
      { name: "Terracotta", hex: "#c56a45", role: "accent" },
    ],
    clothing_tips: ["Try golden neutrals near the face."],
  };
}

describe("color schemas", () => {
  it("accepts a bounded color analysis report", () => {
    const parsed = colorAnalysisReportSchema.parse(validReport());
    expect(parsed.undertone).toBe("warm");
    expect(parsed.palette).toHaveLength(4);
  });

  it("rejects invalid undertone or hex", () => {
    expect(() =>
      colorAnalysisReportSchema.parse({
        ...validReport(),
        undertone: "olive",
      }),
    ).toThrow();

    expect(() =>
      colorAnalysisReportSchema.parse({
        ...validReport(),
        palette: [
          { name: "Bad", hex: "red", role: "best" },
          { name: "Olive", hex: "#6b705c", role: "good" },
          { name: "Cream", hex: "#f3ebe0", role: "neutral" },
          { name: "Terracotta", hex: "#c56a45", role: "accent" },
        ],
      }),
    ).toThrow();
  });

  it("rejects palettes outside 4–12 swatches", () => {
    expect(() =>
      colorAnalysisReportSchema.parse({
        ...validReport(),
        palette: validReport().palette.slice(0, 2),
      }),
    ).toThrow();
  });

  it("requires consent and a photo source to start analysis", () => {
    expect(
      startColorAnalysisSchema.safeParse({
        photo_id: photoId,
        consent_ai_processing: true,
      }).success,
    ).toBe(true);

    expect(
      startColorAnalysisSchema.safeParse({
        storage_path: `${photoId}/x/photo.jpg`,
        consent_ai_processing: true,
      }).success,
    ).toBe(true);

    expect(
      startColorAnalysisSchema.safeParse({
        consent_ai_processing: true,
      }).success,
    ).toBe(false);

    expect(
      startColorAnalysisSchema.safeParse({
        photo_id: photoId,
        consent_ai_processing: false,
      }).success,
    ).toBe(false);
  });

  it("accepts undertone corrections including clear-null", () => {
    expect(
      colorCorrectionSchema.parse({ undertone_override: "cool" })
        .undertone_override,
    ).toBe("cool");
    expect(
      colorCorrectionSchema.parse({ undertone_override: null })
        .undertone_override,
    ).toBeNull();
  });

  it("accepts garment suggest input", () => {
    expect(
      garmentSuggestSchema.parse({ seed_color: "navy", occasion: "office" })
        .seed_color,
    ).toBe("navy");
  });
});
