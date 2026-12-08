export type PulseKind =
  | "overdue_reminder"
  | "active_challenge"
  | "calendar_gap"
  | "grooming_step"
  | "analysis_improvement"
  | "color_practice"
  | "fallback_challenge";

export type PulseCandidate = {
  kind: PulseKind;
  title: string;
  insight: string;
  href: string;
  ctaLabel: string;
  imageSrc?: string | null;
  meta?: Record<string, string>;
};

export type PulseInput = {
  overdueReminderCount: number;
  activeChallenge: {
    title: string;
    userChallengeId: string;
    category?: string | null;
  } | null;
  plannedThisWeek: number;
  unfinishedGroomingSteps: number;
  latestImprovement: string | null;
  latestLookImage: string | null;
  hasColorProfile: boolean;
  hasColorChallengeThisWeek: boolean;
  suggestedChallengeHref?: string;
};

const DEFAULT_CHALLENGES_HREF = "/habits/challenges";

/**
 * Rank Daily Pulse: first matching signal wins.
 */
export function selectDailyPulse(input: PulseInput): PulseCandidate {
  if (input.overdueReminderCount > 0) {
    return {
      kind: "overdue_reminder",
      title: "Catch up on reminders",
      insight: `${input.overdueReminderCount} practice nudge${input.overdueReminderCount === 1 ? "" : "s"} waiting.`,
      href: "/habits/reminders",
      ctaLabel: "Open reminders",
    };
  }

  if (input.activeChallenge) {
    const category = input.activeChallenge.category;
    const href =
      category === "grooming"
        ? "/grooming/routines"
        : category === "color"
          ? "/color/explore"
          : category === "style"
            ? "/wardrobe/combinations"
            : `/habits?complete=${input.activeChallenge.userChallengeId}`;
    return {
      kind: "active_challenge",
      title: input.activeChallenge.title,
      insight: "Your enrolled practice for this period — finish it in the flow you already use.",
      href,
      ctaLabel: "Continue practice",
      imageSrc: input.latestLookImage,
      meta: { userChallengeId: input.activeChallenge.userChallengeId },
    };
  }

  if (input.plannedThisWeek === 0) {
    return {
      kind: "calendar_gap",
      title: "Plan a look this week",
      insight: "A planned day keeps wardrobe practice concrete.",
      href: "/wardrobe/calendar",
      ctaLabel: "Open calendar",
      imageSrc: input.latestLookImage,
    };
  }

  if (input.unfinishedGroomingSteps > 0) {
    return {
      kind: "grooming_step",
      title: "Check off a grooming step",
      insight: `${input.unfinishedGroomingSteps} care step${input.unfinishedGroomingSteps === 1 ? "" : "s"} ready to log.`,
      href: "/grooming/routines",
      ctaLabel: "Open routines",
    };
  }

  if (input.latestImprovement) {
    return {
      kind: "analysis_improvement",
      title: "Practice one improvement",
      insight: input.latestImprovement.slice(0, 160),
      href: "/analyze",
      ctaLabel: "Review look",
      imageSrc: input.latestLookImage,
    };
  }

  if (input.hasColorProfile && !input.hasColorChallengeThisWeek) {
    return {
      kind: "color_practice",
      title: "Practice your palette",
      insight: "Wear or explore one accent from your personal colors.",
      href: "/color/explore",
      ctaLabel: "Explore colors",
    };
  }

  return {
    kind: "fallback_challenge",
    title: "Pick today’s practice",
    insight: "Enroll one small challenge and keep the rhythm going.",
    href: input.suggestedChallengeHref || DEFAULT_CHALLENGES_HREF,
    ctaLabel: "Browse challenges",
  };
}
