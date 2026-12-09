import {
  affiliateDisclosureLabel,
  requireAffiliateDisclosure,
  withPartnerTag,
} from "@/lib/shopping/affiliate";

describe("affiliateDisclosureLabel", () => {
  it("labels affiliate and retailer links", () => {
    expect(affiliateDisclosureLabel(true)).toBe("Affiliate link");
    expect(affiliateDisclosureLabel(false)).toBe("Retailer link");
  });
});

describe("requireAffiliateDisclosure", () => {
  it("requires a URL and discloses affiliates", () => {
    const result = requireAffiliateDisclosure({
      product_url: "https://www.amazon.in/dp/ABC",
      is_affiliate: true,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.disclosure).toMatch(/commission/i);
    }
  });

  it("rejects empty URLs", () => {
    expect(
      requireAffiliateDisclosure({ product_url: "  ", is_affiliate: false }).ok,
    ).toBe(false);
  });
});

describe("withPartnerTag", () => {
  it("appends Associates tag", () => {
    const result = withPartnerTag("https://www.amazon.in/dp/ABC", "dailoom-21");
    expect(result.is_affiliate).toBe(true);
    expect(result.url).toContain("tag=dailoom-21");
  });
});
