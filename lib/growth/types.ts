import type { MilestoneCode } from "@/lib/growth/milestones";

export type GrowthMilestoneEvent = {
  code: string;
  title: string;
  description: string;
  earnedAt: string;
  source: "milestone" | "achievement" | "inferred";
};

export type GrowthStory = {
  hasEnoughSignal: boolean;
  milestones: GrowthMilestoneEvent[];
  analysisCount: number;
  wardrobeCount: number;
  hasColorProfile: boolean;
  analyzerTrend: {
    earlyAvg: number | null;
    recentAvg: number | null;
    sampleSize: number;
    copy: string | null;
  };
  practice: {
    points: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    growthFeatureOptIn: boolean;
  };
  latestWrap: {
    periodKey: string;
    highlights: string[];
    viewedAt: string | null;
  } | null;
  nextSteps: Array<{ label: string; href: string }>;
};

export type ShareCardKind = "milestone" | "monthly_wrap" | "growth_snapshot";

export type ShareCardPayload = {
  title: string;
  subtitle: string;
  stats: Array<{ label: string; value: string }>;
  milestoneCode?: MilestoneCode | string;
  periodKey?: string;
};
