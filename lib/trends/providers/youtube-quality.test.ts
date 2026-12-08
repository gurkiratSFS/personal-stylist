import {
  dedupeByTitleKey,
  isLowQualityYoutubeTitle,
  meetsYoutubeQualityThreshold,
  parseIso8601DurationSeconds,
} from "@/lib/trends/providers/youtube-quality";

describe("isLowQualityYoutubeTitle", () => {
  it("flags barber transformation spam", () => {
    expect(
      isLowQualityYoutubeTitle(
        "💈 Amazing Hair Cutting Transformation | Professional Barber Skills | Trending Hairstyle",
      ),
    ).toBe(true);
  });

  it("allows editorial fashion titles", () => {
    expect(isLowQualityYoutubeTitle("The Only 10 Winter Pieces You Need")).toBe(
      false,
    );
  });
});

describe("meetsYoutubeQualityThreshold", () => {
  it("requires higher views for grooming", () => {
    expect(
      meetsYoutubeQualityThreshold({
        title: "Mens haircut trends 2026",
        viewCount: 10_000,
        category: "grooming",
      }),
    ).toBe(false);
    expect(
      meetsYoutubeQualityThreshold({
        title: "Mens haircut trends 2026",
        viewCount: 40_000,
        category: "grooming",
      }),
    ).toBe(true);
  });

  it("rejects very short clips", () => {
    expect(
      meetsYoutubeQualityThreshold({
        title: "Beard styling tips",
        viewCount: 100_000,
        durationSeconds: 45,
        category: "grooming",
      }),
    ).toBe(false);
  });
});

describe("dedupeByTitleKey", () => {
  it("keeps one of near-identical spam titles", () => {
    const kept = dedupeByTitleKey([
      { title: "Amazing Hair Cutting Transformation 2026" },
      { title: "Amazing Hair Cutting Transformation 2025" },
    ]);
    expect(kept).toHaveLength(1);
  });
});

describe("parseIso8601DurationSeconds", () => {
  it("parses minutes and seconds", () => {
    expect(parseIso8601DurationSeconds("PT8M12S")).toBe(492);
  });
});
