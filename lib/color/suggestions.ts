import {
  COLOR_OCCASIONS,
  GARMENT_SEED_COLORS,
} from "@/lib/color/options";
import type { PaletteSwatch } from "@/lib/color/schemas";

type Undertone = "warm" | "cool" | "neutral";

const OCCASION_PALETTES: Record<
  Undertone,
  Record<string, Array<{ name: string; hex: string; role: PaletteSwatch["role"] }>>
> = {
  warm: {
    casual: [
      { name: "Camel", hex: "#c19a6b", role: "best" },
      { name: "Olive", hex: "#6b705c", role: "good" },
      { name: "Cream", hex: "#f3ebe0", role: "neutral" },
      { name: "Terracotta", hex: "#c56a45", role: "accent" },
    ],
    office: [
      { name: "Warm navy", hex: "#243b55", role: "best" },
      { name: "Camel", hex: "#c19a6b", role: "good" },
      { name: "Ivory", hex: "#f6f1e7", role: "neutral" },
      { name: "Rust", hex: "#b55239", role: "accent" },
    ],
    evening: [
      { name: "Burgundy", hex: "#6b2d3c", role: "best" },
      { name: "Champagne", hex: "#e6d5b8", role: "good" },
      { name: "Espresso", hex: "#3b2a22", role: "neutral" },
      { name: "Gold", hex: "#c9a227", role: "accent" },
    ],
    weekend: [
      { name: "Denim", hex: "#4a6fa5", role: "good" },
      { name: "Sand", hex: "#d8c3a5", role: "best" },
      { name: "Forest", hex: "#2f4f3e", role: "good" },
      { name: "Coral", hex: "#e07a5f", role: "accent" },
    ],
    travel: [
      { name: "Khaki", hex: "#9c8f6e", role: "best" },
      { name: "Soft white", hex: "#f5f5f5", role: "neutral" },
      { name: "Olive", hex: "#6b705c", role: "good" },
      { name: "Brick", hex: "#a0452f", role: "accent" },
    ],
  },
  cool: {
    casual: [
      { name: "Cool grey", hex: "#8a8a8a", role: "best" },
      { name: "Ice blue", hex: "#a8c5d4", role: "good" },
      { name: "White", hex: "#f5f5f5", role: "neutral" },
      { name: "Berry", hex: "#7a3e5c", role: "accent" },
    ],
    office: [
      { name: "True navy", hex: "#1e3a5f", role: "best" },
      { name: "Charcoal", hex: "#3a3a3a", role: "good" },
      { name: "Crisp white", hex: "#ffffff", role: "neutral" },
      { name: "Emerald", hex: "#0f6b4c", role: "accent" },
    ],
    evening: [
      { name: "Black", hex: "#111111", role: "best" },
      { name: "Silver grey", hex: "#b0b0b0", role: "good" },
      { name: "Sapphire", hex: "#1f4e79", role: "good" },
      { name: "Fuchsia", hex: "#b83280", role: "accent" },
    ],
    weekend: [
      { name: "Denim", hex: "#4a6fa5", role: "best" },
      { name: "Lavender", hex: "#9a8cbb", role: "good" },
      { name: "Soft black", hex: "#222222", role: "neutral" },
      { name: "Mint", hex: "#8fbcb0", role: "accent" },
    ],
    travel: [
      { name: "Slate", hex: "#5c6b73", role: "best" },
      { name: "White", hex: "#f5f5f5", role: "neutral" },
      { name: "Indigo", hex: "#3d4f7c", role: "good" },
      { name: "Teal", hex: "#2a7a7b", role: "accent" },
    ],
  },
  neutral: {
    casual: [
      { name: "Soft navy", hex: "#2c3e50", role: "best" },
      { name: "Stone", hex: "#cfc6b8", role: "good" },
      { name: "White", hex: "#f5f5f5", role: "neutral" },
      { name: "Soft coral", hex: "#e07a5f", role: "accent" },
    ],
    office: [
      { name: "Navy", hex: "#1e3a5f", role: "best" },
      { name: "Grey", hex: "#8a8a8a", role: "good" },
      { name: "Ivory", hex: "#f6f1e7", role: "neutral" },
      { name: "Soft burgundy", hex: "#6b2d3c", role: "accent" },
    ],
    evening: [
      { name: "Black", hex: "#111111", role: "best" },
      { name: "Champagne", hex: "#e6d5b8", role: "good" },
      { name: "Deep teal", hex: "#1f5c5c", role: "good" },
      { name: "Rose", hex: "#c97b84", role: "accent" },
    ],
    weekend: [
      { name: "Denim", hex: "#4a6fa5", role: "best" },
      { name: "Olive", hex: "#6b705c", role: "good" },
      { name: "Cream", hex: "#f3ebe0", role: "neutral" },
      { name: "Mustard", hex: "#c9a227", role: "accent" },
    ],
    travel: [
      { name: "Camel", hex: "#c19a6b", role: "good" },
      { name: "Navy", hex: "#1e3a5f", role: "best" },
      { name: "White", hex: "#f5f5f5", role: "neutral" },
      { name: "Forest", hex: "#2f4f3e", role: "accent" },
    ],
  },
};

const PAIRINGS: Record<
  string,
  Partial<Record<Undertone, string[]>>
> = {
  navy: {
    warm: ["Camel trousers", "Ivory knit", "Brown leather shoes"],
    cool: ["Charcoal trousers", "Crisp white shirt", "Silver accessories"],
    neutral: ["Grey trousers", "White sneakers", "Tan belt"],
  },
  white: {
    warm: ["Olive chinos", "Camel blazer", "Cognac loafers"],
    cool: ["Black trousers", "Denim jacket", "Cool-grey sneakers"],
    neutral: ["Navy jeans", "Stone cardigan", "Black sneakers"],
  },
  black: {
    warm: ["Warm grey trousers", "Soft white shirt", "Gold jewelry"],
    cool: ["Cool white shirt", "Silver accents", "Sapphire accessories"],
    neutral: ["White sneakers", "Grey coat", "Minimal watch"],
  },
  beige: {
    warm: ["White tee", "Olive jacket", "Brown boots"],
    cool: ["Soft white shirt", "Denim", "Cool grey scarf"],
    neutral: ["Navy blazer", "White sneakers", "Brown belt"],
  },
  olive: {
    warm: ["Cream knit", "Camel coat", "Brown boots"],
    cool: ["White shirt", "Indigo jeans", "Black boots"],
    neutral: ["Navy trousers", "White sneakers", "Tan bag"],
  },
  burgundy: {
    warm: ["Camel coat", "Ivory blouse", "Gold accents"],
    cool: ["Charcoal trousers", "Crisp white", "Silver jewelry"],
    neutral: ["Navy trousers", "Cream knit", "Black shoes"],
  },
  camel: {
    warm: ["Cream trousers", "White shirt", "Brown loafers"],
    cool: ["Cool grey trousers", "White tee", "Black sneakers"],
    neutral: ["Navy jeans", "White sneakers", "Olive jacket"],
  },
  grey: {
    warm: ["Camel knit", "Ivory shirt", "Brown shoes"],
    cool: ["True navy", "White shirt", "Black shoes"],
    neutral: ["White sneakers", "Denim jacket", "Black belt"],
  },
  denim: {
    warm: ["Cream sweater", "Camel coat", "Brown boots"],
    cool: ["White tee", "Black leather jacket", "Cool sneakers"],
    neutral: ["White sneakers", "Grey hoodie", "Navy overshirt"],
  },
  forest: {
    warm: ["Camel trousers", "Cream knit", "Brown boots"],
    cool: ["White shirt", "Charcoal coat", "Black shoes"],
    neutral: ["Stone trousers", "White sneakers", "Navy jacket"],
  },
  coral: {
    warm: ["Cream trousers", "White shirt", "Tan sandals"],
    cool: ["Cool white", "Soft grey", "Silver jewelry"],
    neutral: ["Navy jeans", "White sneakers", "Stone jacket"],
  },
  lavender: {
    warm: ["Cream knit", "Soft white", "Gold accents"],
    cool: ["Cool grey", "White shirt", "Silver jewelry"],
    neutral: ["Navy trousers", "White sneakers", "Charcoal coat"],
  },
};

export function getOccasionPalettes(undertone: Undertone) {
  return COLOR_OCCASIONS.map((occasion) => ({
    occasion: occasion.value,
    label: occasion.label,
    swatches: OCCASION_PALETTES[undertone][occasion.value] ?? [],
  }));
}

export function suggestFromGarmentColor(
  seed: string,
  undertone: Undertone,
  occasion?: string,
) {
  const seedMeta = GARMENT_SEED_COLORS.find((entry) => entry.value === seed);
  const suggestions =
    PAIRINGS[seed]?.[undertone] ??
    PAIRINGS[seed]?.neutral ??
    ["White sneakers", "Navy layer", "Neutral trousers"];

  return {
    seed: seedMeta ?? { value: seed, label: seed, hex: "#888888" },
    undertone,
    occasion: occasion ?? null,
    suggestions: suggestions.map((content, index) => ({
      rank: index,
      content,
    })),
    note: "Suggestions are styling ideas based on your effective undertone and a chosen garment color—not product listings.",
  };
}
