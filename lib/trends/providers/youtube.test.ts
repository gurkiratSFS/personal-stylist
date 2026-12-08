import { mapYoutubeSearchItem } from "@/lib/trends/providers/youtube";

describe("mapYoutubeSearchItem", () => {
  it("maps a search hit into a normalized draft", () => {
    const draft = mapYoutubeSearchItem(
      {
        id: { videoId: "abc123" },
        snippet: {
          title: "Summer fits",
          description: "Looks that work",
          publishedAt: "2026-06-01T10:00:00Z",
          channelId: "chan1",
          channelTitle: "Style Channel",
          thumbnails: {
            high: { url: "https://i.ytimg.com/vi/abc123/hqdefault.jpg" },
          },
        },
      },
      "fashion",
      "global",
    );
    expect(draft?.provider).toBe("youtube");
    expect(draft?.external_key).toBe("abc123");
    expect(draft?.video?.video_id).toBe("abc123");
    expect(draft?.source_url).toContain("abc123");
  });

  it("rejects items without published date", () => {
    expect(
      mapYoutubeSearchItem(
        {
          id: { videoId: "x" },
          snippet: { title: "No date" },
        },
        "fashion",
        "global",
      ),
    ).toBeNull();
  });

  it("rejects low-quality barber spam titles", () => {
    expect(
      mapYoutubeSearchItem(
        {
          id: { videoId: "spam1" },
          snippet: {
            title:
              "💈 Amazing Hair Cutting Transformation | Professional Barber Skills | Trending Hairstyle",
            publishedAt: "2026-06-01T10:00:00Z",
          },
        },
        "grooming",
        "global",
        { viewCount: 500_000, durationSeconds: 400 },
      ),
    ).toBeNull();
  });

  it("keeps editorial grooming with enough views", () => {
    const draft = mapYoutubeSearchItem(
      {
        id: { videoId: "good1" },
        snippet: {
          title: "Modern mens hairstyle trends explained",
          publishedAt: "2026-06-01T10:00:00Z",
        },
      },
      "grooming",
      "global",
      { viewCount: 80_000, durationSeconds: 480 },
    );
    expect(draft?.external_key).toBe("good1");
  });
});
