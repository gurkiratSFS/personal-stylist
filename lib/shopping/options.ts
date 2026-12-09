export const SHOPPING_RETAILERS = [
  { value: "amazon", label: "Amazon" },
  { value: "flipkart", label: "Flipkart" },
  { value: "myntra", label: "Myntra" },
] as const;

export const SHOPPING_PROVIDERS = SHOPPING_RETAILERS;

export const REC_CONTEXT_TYPES = [
  { value: "style", label: "Style DNA" },
  { value: "outfit", label: "Outfit analysis" },
  { value: "wardrobe_gap", label: "Wardrobe gap" },
  { value: "grooming", label: "Grooming" },
  { value: "manual", label: "Manual" },
] as const;

export const BUDGET_FILTERS = [
  { value: "any", label: "Any budget" },
  { value: "under_1000", label: "Under ₹1,000", maxAmount: 1000 },
  { value: "under_3000", label: "Under ₹3,000", maxAmount: 3000 },
  { value: "under_7000", label: "Under ₹7,000", maxAmount: 7000 },
  { value: "premium", label: "₹7,000+", minAmount: 7000 },
] as const;

export type ShoppingRetailer = (typeof SHOPPING_RETAILERS)[number]["value"];
export type RecContextType = (typeof REC_CONTEXT_TYPES)[number]["value"];

export function optionValues<T extends readonly { value: string }[]>(
  options: T,
): T[number]["value"][] {
  return options.map((option) => option.value);
}

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined,
) {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}

export function budgetMaxAmount(budget: string | undefined): number | undefined {
  const match = BUDGET_FILTERS.find((b) => b.value === budget);
  if (!match || match.value === "any") return undefined;
  if ("maxAmount" in match) return match.maxAmount;
  return undefined;
}
