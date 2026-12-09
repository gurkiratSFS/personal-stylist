import { normalizedProductDraftSchema } from "@/lib/shopping/schemas";

describe("normalizedProductDraftSchema", () => {
  it("accepts a valid Amazon draft", () => {
    const parsed = normalizedProductDraftSchema.safeParse({
      provider: "amazon",
      external_key: "B00TEST",
      title: "Navy Oxford Shirt",
      offer: {
        retailer: "amazon",
        price: 1299,
        currency: "INR",
        product_url: "https://www.amazon.in/dp/B00TEST",
        is_affiliate: true,
      },
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects drafts without product URL", () => {
    const parsed = normalizedProductDraftSchema.safeParse({
      provider: "amazon",
      external_key: "x",
      title: "Item",
      offer: {
        retailer: "amazon",
        product_url: "",
        is_affiliate: false,
      },
    });
    expect(parsed.success).toBe(false);
  });
});
