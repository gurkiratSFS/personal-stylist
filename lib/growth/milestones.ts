export const MILESTONE_CODES = [
  "first_analysis",
  "color_locked",
  "wardrobe_10",
  "wardrobe_25",
  "streak_7",
  "first_challenge",
  "level_5",
  "level_10",
] as const;

export type MilestoneCode = (typeof MILESTONE_CODES)[number];

export type MilestoneDef = {
  code: MilestoneCode;
  title: string;
  description: string;
  celebration: string;
};

export const MILESTONE_DEFS: Record<MilestoneCode, MilestoneDef> = {
  first_analysis: {
    code: "first_analysis",
    title: "First look reviewed",
    description: "You uploaded an outfit and got a styling report.",
    celebration: "Your first analysis is in — a clear baseline for what to improve next.",
  },
  color_locked: {
    code: "color_locked",
    title: "Color profile locked",
    description: "Undertone and palette are on your Style DNA.",
    celebration: "Color is locked. Future recommendations can stay coherent with your palette.",
  },
  wardrobe_10: {
    code: "wardrobe_10",
    title: "Ten pieces cataloged",
    description: "Your digital closet has real coverage.",
    celebration: "Ten pieces in the closet — combinations and try-ons get more useful from here.",
  },
  wardrobe_25: {
    code: "wardrobe_25",
    title: "Twenty-five pieces cataloged",
    description: "A working wardrobe you can plan from.",
    celebration: "Twenty-five pieces filed — your closet can support real weekly planning.",
  },
  streak_7: {
    code: "streak_7",
    title: "Seven-day practice streak",
    description: "A full week of showing up for style practice.",
    celebration: "Seven days of practice — consistency is the product.",
  },
  first_challenge: {
    code: "first_challenge",
    title: "First challenge finished",
    description: "You completed a practice challenge.",
    celebration: "First challenge done — small actions compound into a clearer wardrobe.",
  },
  level_5: {
    code: "level_5",
    title: "Reached level 5",
    description: "Practice points pushed you into level 5.",
    celebration: "Level 5 unlocked — your practice loop is sticking.",
  },
  level_10: {
    code: "level_10",
    title: "Reached level 10",
    description: "Practice points pushed you into level 10.",
    celebration: "Level 10 — a serious practice streak of real styling actions.",
  },
};

export function milestoneDef(code: string): MilestoneDef | null {
  if ((MILESTONE_CODES as readonly string[]).includes(code)) {
    return MILESTONE_DEFS[code as MilestoneCode];
  }
  return null;
}
