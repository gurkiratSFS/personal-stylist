export type HomeChecklistItem = {
  id: string;
  label: string;
  href: string;
  done: boolean;
  optional?: boolean;
};

export function buildHomeChecklist(input: {
  essentialsComplete: boolean;
  hasColor: boolean;
  analyses: number;
  wardrobeItems: number;
  combinations: number;
  plannedLooks: number;
  groomingSessions: number;
  habitsActivity?: boolean;
}): HomeChecklistItem[] {
  return [
    {
      id: "style",
      label: "Set style preferences",
      href: input.essentialsComplete ? "/profile#style-dna" : "/onboarding",
      done: input.essentialsComplete,
    },
    {
      id: "color",
      label: "Find your colors",
      href: "/color?new=1",
      done: input.hasColor,
    },
    {
      id: "analyze",
      label: "Analyze a first outfit",
      href: "/analyze?new=1",
      done: input.analyses > 0,
    },
    {
      id: "wardrobe",
      label: "Add 5 wardrobe pieces",
      href: "/wardrobe?new=1",
      done: input.wardrobeItems >= 5,
    },
    {
      id: "plan",
      label: "Build a look and plan a day",
      href:
        input.combinations > 0 ? "/wardrobe/calendar" : "/wardrobe/combinations",
      done: input.combinations > 0 && input.plannedLooks > 0,
    },
    {
      id: "grooming",
      label: "Try a grooming plan",
      href: "/grooming?new=1",
      done: input.groomingSessions > 0,
      optional: true,
    },
    {
      id: "habits",
      label: "Start a habit challenge",
      href: "/habits/challenges",
      done: Boolean(input.habitsActivity),
      optional: true,
    },
  ];
}

export const HOME_DONT_MISS = [
  {
    title: "Compare looks",
    body: "Side-by-side styling call on two outfits.",
    href: "/analyze/compare",
  },
  {
    title: "Plan days",
    body: "Put a saved look on the calendar.",
    href: "/wardrobe/calendar",
  },
  {
    title: "Try-on",
    body: "Dress a mannequin matched to your tone.",
    href: "/wardrobe/combinations",
  },
  {
    title: "Color ideas",
    body: "Occasion palettes for clothes you own.",
    href: "/color/explore",
  },
  {
    title: "Routines",
    body: "Care steps from your grooming plan.",
    href: "/grooming/routines",
  },
  {
    title: "Today’s challenge",
    body: "Enroll and complete a practice challenge.",
    href: "/habits/challenges",
  },
] as const;
