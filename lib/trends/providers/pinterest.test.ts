import { mapPinterestPin } from "@/lib/trends/providers/pinterest";

describe("mapPinterestPin", () => {
  it("maps a pin into a normalized draft", () => {
    const draft = mapPinterestPin(
      {
        id: "pin99",
        title: "Navy layering",
        description: "Clean winter stack",
        created_at: "2026-05-01T12:00:00",
        link: "https://www.pinterest.com/pin/pin99/",
        media: {
          images: {
            originals: {
              url: "https://i.pinimg.com/originals/example.jpg",
            },
          },
        },
        board_owner: { username: "stylist" },
      },
      "fashion",
      "global",
    );
    expect(draft?.provider).toBe("pinterest");
    expect(draft?.external_key).toBe("pin99");
    expect(draft?.media[0]?.media_type).toBe("image");
  });

  it("rejects pins without created_at", () => {
    expect(
      mapPinterestPin(
        { id: "x", title: "No date", link: "https://www.pinterest.com/pin/x/" },
        "fashion",
        "IN",
      ),
    ).toBeNull();
  });
});
