export const COLOR_UNDERTONES = [
  {
    value: "warm",
    label: "Warm",
    description:
      "Visible warmth in the skin — golden, peach, or olive cast. Earthy and golden clothing colors often sit well.",
  },
  {
    value: "cool",
    label: "Cool",
    description:
      "Visible coolness — pink, blue, or rosy cast. Clear blues, berry tones, and cool neutrals often sit well.",
  },
  {
    value: "neutral",
    label: "Neutral",
    description:
      "Balanced visible tone without a strong warm or cool cast. Both warm and cool clothing colors can work.",
  },
] as const;

export const COLOR_CONFIDENCE = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export const PALETTE_ROLES = [
  {
    value: "best",
    label: "Wear often",
    hint: "Make these the main color of the outfit. They usually look the most like you.",
  },
  {
    value: "good",
    label: "Works well",
    hint: "Safe choices when you want the outfit to feel intentional.",
  },
  {
    value: "neutral",
    label: "Easy base",
    hint: "Trousers, shirts, and coats. Build the rest of the outfit on these.",
  },
  {
    value: "accent",
    label: "A small pop",
    hint: "One piece only — a shoe, scarf, or bag — not the whole outfit.",
  },
  {
    value: "avoid",
    label: "Use rarely",
    hint: "Fine in a tiny amount. Tiring when it covers most of what you’re wearing.",
  },
] as const;

export const COLOR_OCCASIONS = [
  { value: "casual", label: "Casual" },
  { value: "office", label: "Office" },
  { value: "evening", label: "Evening" },
  { value: "weekend", label: "Weekend" },
  { value: "travel", label: "Travel" },
] as const;

/** Deterministic complementary suggestions by undertone + seed color family. */
export const GARMENT_SEED_COLORS = [
  { value: "navy", label: "Navy", hex: "#1e3a5f" },
  { value: "white", label: "White", hex: "#f5f5f5" },
  { value: "black", label: "Black", hex: "#111111" },
  { value: "beige", label: "Beige", hex: "#d8c3a5" },
  { value: "olive", label: "Olive", hex: "#6b705c" },
  { value: "burgundy", label: "Burgundy", hex: "#6b2d3c" },
  { value: "camel", label: "Camel", hex: "#c19a6b" },
  { value: "grey", label: "Grey", hex: "#8a8a8a" },
  { value: "denim", label: "Denim", hex: "#4a6fa5" },
  { value: "forest", label: "Forest green", hex: "#2f4f3e" },
  { value: "coral", label: "Coral", hex: "#e07a5f" },
  { value: "lavender", label: "Lavender", hex: "#9a8cbb" },
] as const;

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

export function undertoneDescription(value: string | null | undefined) {
  return COLOR_UNDERTONES.find((entry) => entry.value === value)?.description ?? null;
}
