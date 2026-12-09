import {
  formatMoney,
  normalizeCurrencyCode,
  withinBudget,
} from "@/lib/shopping/currency";

describe("normalizeCurrencyCode", () => {
  it("defaults invalid codes to INR", () => {
    expect(normalizeCurrencyCode("inr")).toBe("INR");
    expect(normalizeCurrencyCode("xx")).toBe("INR");
  });
});

describe("formatMoney", () => {
  it("formats INR amounts", () => {
    const value = formatMoney(2499, "INR");
    expect(value).toContain("2");
    expect(value).toMatch(/₹|INR/);
  });

  it("returns null for missing amounts", () => {
    expect(formatMoney(null, "INR")).toBeNull();
  });
});

describe("withinBudget", () => {
  it("respects max amount", () => {
    expect(withinBudget(500, 1000)).toBe(true);
    expect(withinBudget(1500, 1000)).toBe(false);
  });
});
