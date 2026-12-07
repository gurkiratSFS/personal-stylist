import { getEffectiveColorProfile } from "@/lib/color/effective";

const basePalette = [
  { name: "Camel", hex: "#c19a6b", role: "best" },
  { name: "Olive", hex: "#6b705c", role: "good" },
];

describe("getEffectiveColorProfile", () => {
  it("uses estimate when no overrides are set", () => {
    const effective = getEffectiveColorProfile({
      undertone_estimate: "warm",
      undertone_override: null,
      palette: basePalette,
      palette_override: null,
      confidence: "medium",
      summary: "Warm cast.",
      user_corrections: {},
    });

    expect(effective.undertone).toBe("warm");
    expect(effective.undertoneSource).toBe("estimate");
    expect(effective.palette).toEqual(basePalette);
    expect(effective.paletteSource).toBe("estimate");
  });

  it("prefers user undertone and palette overrides", () => {
    const overridePalette = [
      { name: "Navy", hex: "#1e3a5f", role: "best" },
    ];
    const effective = getEffectiveColorProfile({
      undertone_estimate: "warm",
      undertone_override: "cool",
      palette: basePalette,
      palette_override: overridePalette,
      confidence: "low",
      summary: null,
      user_corrections: { notes: "Lighting was cool" },
    });

    expect(effective.undertone).toBe("cool");
    expect(effective.undertoneSource).toBe("override");
    expect(effective.palette).toEqual(overridePalette);
    expect(effective.paletteSource).toBe("override");
    expect(effective.corrections.notes).toBe("Lighting was cool");
  });
});
