export type HabitCreditEvent =
  | "grooming_routine_step"
  | "calendar_planned"
  | "combination_created"
  | "color_analysis"
  | "outfit_analysis"
  | "reminder_created"
  | "goal_created";

export type CreditableChallenge = {
  userChallengeId: string;
  challengeId: string;
  slug: string;
  category: string;
  cadence: string;
  completionMode?: "verified_event" | "journal" | string | null;
  verificationEvent?: string | null;
};

/** Prefer explicit verification_event; fall back to slug/category heuristics. */
export function matchingChallengesForEvent(
  event: HabitCreditEvent,
  active: CreditableChallenge[],
): CreditableChallenge[] {
  return active.filter((challenge) => {
    if (challenge.completionMode === "journal") return false;
    if (challenge.verificationEvent) {
      return challenge.verificationEvent === event;
    }
    return heuristicMatch(event, challenge);
  });
}

function heuristicMatch(
  event: HabitCreditEvent,
  c: CreditableChallenge,
): boolean {
  switch (event) {
    case "grooming_routine_step":
      return (
        c.category === "grooming" ||
        c.slug.includes("grooming") ||
        c.slug.includes("tidy")
      );
    case "calendar_planned":
      return (
        c.slug.includes("calendar") ||
        c.slug.includes("plan") ||
        c.slug.includes("outfit")
      );
    case "combination_created":
      return (
        c.slug.includes("combo") ||
        c.slug.includes("combination") ||
        c.slug.includes("wardrobe") ||
        c.slug.includes("reuse")
      );
    case "color_analysis":
      return (
        c.category === "color" ||
        c.slug.includes("color") ||
        c.slug.includes("palette")
      );
    case "outfit_analysis":
      return (
        c.slug.includes("outfit") ||
        c.slug.includes("intentional") ||
        c.slug.includes("style")
      );
    case "reminder_created":
      return c.slug.includes("reminder");
    case "goal_created":
      return c.slug.includes("goal");
    default:
      return false;
  }
}

export function actionHrefForChallenge(challenge: {
  action_href?: string | null;
  category?: string | null;
  completion_mode?: string | null;
}): string {
  if (challenge.action_href) return challenge.action_href;
  if (challenge.completion_mode === "journal") return "/habits/challenges";
  switch (challenge.category) {
    case "grooming":
      return "/grooming/routines";
    case "color":
      return "/color/explore";
    case "style":
      return "/wardrobe/combinations";
    default:
      return "/habits";
  }
}
