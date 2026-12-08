export type LadderStepId =
  | "essentials"
  | "analyze"
  | "wardrobe"
  | "color"
  | "combination"
  | "plan"
  | "grooming"
  | "habits";

export type LadderInput = {
  essentialsComplete: boolean;
  analyses: number;
  wardrobeItems: number;
  hasColor: boolean;
  combinations: number;
  plannedLooks: number;
  groomingSessions: number;
  habitsActivity: boolean;
  overdueReminders?: number;
};

export type LadderStep = {
  id: LadderStepId;
  label: string;
  ctaLabel: string;
  href: string;
  done: boolean;
  optional?: boolean;
};

export type HomeChecklistItem = {
  id: string;
  label: string;
  href: string;
  done: boolean;
  optional?: boolean;
};

/** Canonical first-week order — CTA and checklist must stay aligned. */
export function buildLadderSteps(input: LadderInput): LadderStep[] {
  return [
    {
      id: "essentials",
      label: "Set style preferences",
      ctaLabel: "Finish style essentials",
      href: input.essentialsComplete ? "/profile#style-dna" : "/onboarding",
      done: input.essentialsComplete,
    },
    {
      id: "analyze",
      label: "Analyze a first outfit",
      ctaLabel: "Analyze your first look",
      href: "/analyze?new=1",
      done: input.analyses > 0,
    },
    {
      id: "wardrobe",
      label: "Add 5 wardrobe pieces",
      ctaLabel: "Add wardrobe pieces",
      href: "/wardrobe?new=1",
      done: input.wardrobeItems >= 5,
    },
    {
      id: "color",
      label: "Find your colors",
      ctaLabel: "Find my colors",
      href: "/color?new=1",
      done: input.hasColor,
    },
    {
      id: "combination",
      label: "Build your first look",
      ctaLabel: "Build your first look",
      href: "/wardrobe/combinations",
      done: input.combinations > 0,
    },
    {
      id: "plan",
      label: "Plan a day this week",
      ctaLabel: "Plan a day this week",
      href: "/wardrobe/calendar",
      done: input.plannedLooks > 0,
    },
    {
      id: "grooming",
      label: "Try a grooming plan",
      ctaLabel: "Try a grooming plan",
      href: "/grooming?new=1",
      done: input.groomingSessions > 0,
      optional: true,
    },
    {
      id: "habits",
      label: "Start a habit challenge",
      ctaLabel: "Start a habit challenge",
      href: "/habits/challenges",
      done: input.habitsActivity,
      optional: true,
    },
  ];
}

export function getNextLadderStep(
  input: LadderInput,
): { href: string; label: string } {
  const steps = buildLadderSteps(input);
  const nextRequired = steps.find((step) => !step.done && !step.optional);
  if (nextRequired) {
    return { href: nextRequired.href, label: nextRequired.ctaLabel };
  }

  if ((input.overdueReminders ?? 0) > 0) {
    return { href: "/habits", label: "Catch up on reminders" };
  }

  const nextOptional = steps.find((step) => !step.done && step.optional);
  if (nextOptional) {
    return { href: nextOptional.href, label: nextOptional.ctaLabel };
  }

  return { href: "/analyze?new=1", label: "Analyze a new look" };
}

export function buildLadderChecklist(input: LadderInput): HomeChecklistItem[] {
  return buildLadderSteps(input).map((step) => ({
    id: step.id,
    label: step.label,
    href: step.href,
    done: step.done,
    optional: step.optional,
  }));
}

/** True once the user has a first analysis and at least one wardrobe piece. */
export function hasHomeFoundation(input: {
  analyses: number;
  wardrobeItems: number;
}): boolean {
  return input.analyses > 0 && input.wardrobeItems >= 1;
}
