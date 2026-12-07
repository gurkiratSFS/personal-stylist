import {
  getOccasionPalettes,
  suggestFromGarmentColor,
} from "@/lib/color/suggestions";

describe("color suggestions", () => {
  it("returns occasion palettes for each undertone", () => {
    const warm = getOccasionPalettes("warm");
    expect(warm.length).toBeGreaterThanOrEqual(5);
    expect(warm[0].swatches.length).toBeGreaterThanOrEqual(3);
  });

  it("suggests complementary pieces from a garment seed", () => {
    const result = suggestFromGarmentColor("navy", "cool", "office");
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.seed.value).toBe("navy");
    expect(result.note).toMatch(/styling ideas/i);
  });
});
