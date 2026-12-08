import { normalizedTrendDraftSchema } from "@/lib/trends/schemas";

describe("normalizedTrendDraftSchema", () => {
  it("accepts a valid draft", () => {
    const draft = normalizedTrendDraftSchema.parse({
      provider: "youtube",
      external_key: "yt-abc",
      title: "Street style edit",
      description: "Current looks",
      category: "fashion",
      region: "global",
      source_url: "https://www.youtube.com/watch?v=abc",
      published_at: "2026-06-01T00:00:00.000Z",
      media: [
        {
          media_type: "video_thumb",
          media_url: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
        },
      ],
      video: {
        platform: "youtube",
        video_id: "abc",
        title: "Street style edit",
        thumbnail_url: "https://i.ytimg.com/vi/abc/hqdefault.jpg",
        embed_url: "https://www.youtube.com/embed/abc",
      },
    });
    expect(draft.external_key).toBe("yt-abc");
  });

  it("rejects missing source url", () => {
    expect(() =>
      normalizedTrendDraftSchema.parse({
        provider: "pinterest",
        external_key: "pin-1",
        title: "Look",
        category: "fashion",
        source_url: "",
        published_at: "2026-06-01T00:00:00.000Z",
      }),
    ).toThrow();
  });
});
