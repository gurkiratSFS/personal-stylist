import {
  buildCategoryQueryHints,
  primarySearchQuery,
  styleTokenToSearchPhrase,
} from "@/lib/trends/queries";

describe("styleTokenToSearchPhrase", () => {
  it("humanizes underscore tokens", () => {
    expect(styleTokenToSearchPhrase("smart_casual")).toBe("smart casual");
  });
});

describe("buildCategoryQueryHints", () => {
  it("keeps category phrases first and personalizes with styles", () => {
    const hints = buildCategoryQueryHints({
      category: "footwear",
      styleTokens: ["classic", "minimal"],
    });
    expect(hints[0]).toContain("sneaker trends");
    expect(hints[0]).toContain("classic");
    expect(hints[0]).toContain("minimal");
    expect(hints[1]).toContain("mens shoes");
  });

  it("returns base category hints when styles are empty", () => {
    expect(buildCategoryQueryHints({ category: "beauty" })[0]).toContain(
      "makeup trends",
    );
  });
});

describe("primarySearchQuery", () => {
  it("rejects bare style tokens", () => {
    expect(primarySearchQuery(["classic"], "fashion")).toBe(
      "men fashion trends 2026",
    );
  });

  it("accepts category-anchored personalized queries", () => {
    expect(
      primarySearchQuery(["men fashion trends classic"], "fashion"),
    ).toBe("men fashion trends classic");
  });
});
