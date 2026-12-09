import { mapAmazonItem } from "@/lib/shopping/providers/amazon";

describe("mapAmazonItem", () => {
  it("maps a SearchItems hit into a normalized draft", () => {
    const draft = mapAmazonItem(
      {
        ASIN: "B00ABC",
        DetailPageURL: "https://www.amazon.in/dp/B00ABC",
        ItemInfo: {
          Title: { DisplayValue: "Minimal Leather Sneakers" },
          ByLineInfo: { Brand: { DisplayValue: "Example" } },
        },
        Images: {
          Primary: { Large: { URL: "https://m.media-amazon.com/images/I/x.jpg" } },
        },
        Offers: {
          Listings: [
            {
              Price: { Amount: 3499, Currency: "INR" },
              Availability: { Message: "In Stock" },
            },
          ],
        },
        CustomerReviews: { StarRating: { Value: 4.4 }, Count: 120 },
      },
      "dailoom-21",
      "INR",
    );

    expect(draft?.external_key).toBe("B00ABC");
    expect(draft?.offer.is_affiliate).toBe(true);
    expect(draft?.offer.product_url).toContain("tag=dailoom-21");
    expect(draft?.reviews?.rating).toBe(4.4);
  });

  it("rejects items without ASIN/title", () => {
    expect(mapAmazonItem({}, "tag", "INR")).toBeNull();
  });
});
