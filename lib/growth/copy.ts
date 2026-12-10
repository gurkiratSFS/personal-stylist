import type { GrowthStory } from "@/lib/growth/types";

export function emptyGrowthCopy() {
  return {
    title: "Your growth story starts with a few actions",
    body: "Analyze a look, file a wardrobe piece, or lock your colors — then come back to see how your practice builds.",
  };
}

export function analyzerTrendCopy(
  earlyAvg: number | null,
  recentAvg: number | null,
  sampleSize: number,
): string | null {
  if (earlyAvg == null || recentAvg == null || sampleSize < 2) return null;
  const delta = recentAvg - earlyAvg;
  if (Math.abs(delta) < 0.15) {
    return `Your recent looks are holding steady around ${recentAvg.toFixed(1)} — keep iterating on fit and color.`;
  }
  if (delta > 0) {
    return `Recent reports average ${recentAvg.toFixed(1)}, up from ${earlyAvg.toFixed(1)} on your earlier looks.`;
  }
  return `Recent reports average ${recentAvg.toFixed(1)} vs ${earlyAvg.toFixed(1)} earlier — a good signal to revisit footwear, color, or occasion fit.`;
}

export function growthHeadline(story: GrowthStory): string {
  if (!story.hasEnoughSignal) {
    return emptyGrowthCopy().title;
  }
  if (story.practice.currentStreak >= 7) {
    return "A week of practice, compounding";
  }
  if (story.milestones.length >= 4) {
    return "From first steps to a connected practice";
  }
  return "Your Style DNA in motion";
}

export function growthSupporting(story: GrowthStory): string {
  if (!story.hasEnoughSignal) {
    return emptyGrowthCopy().body;
  }
  const parts: string[] = [];
  if (story.wardrobeCount > 0) {
    parts.push(`${story.wardrobeCount} wardrobe pieces`);
  }
  if (story.analysisCount > 0) {
    parts.push(`${story.analysisCount} analyses`);
  }
  if (story.practice.level > 1) {
    parts.push(`practice level ${story.practice.level}`);
  }
  if (parts.length === 0) {
    return "Small styling actions are starting to stack into a clearer wardrobe.";
  }
  return `So far: ${parts.join(" · ")}.`;
}

export function monthlyHighlightTemplates(stats: {
  analysisCount: number;
  wardrobeAdded: number;
  pointsEarned: number;
  challengesCompleted: number;
  earlyAvgScore: number | null;
  recentAvgScore: number | null;
}): string[] {
  const highlights: string[] = [];
  if (stats.analysisCount > 0) {
    highlights.push(`Reviewed ${stats.analysisCount} look${stats.analysisCount === 1 ? "" : "s"}.`);
  }
  if (stats.wardrobeAdded > 0) {
    highlights.push(`Added ${stats.wardrobeAdded} piece${stats.wardrobeAdded === 1 ? "" : "s"} to your closet.`);
  }
  if (stats.challengesCompleted > 0) {
    highlights.push(`Finished ${stats.challengesCompleted} practice challenge${stats.challengesCompleted === 1 ? "" : "s"}.`);
  }
  if (stats.pointsEarned > 0) {
    highlights.push(`Earned ${stats.pointsEarned} practice points.`);
  }
  const trend = analyzerTrendCopy(
    stats.earlyAvgScore,
    stats.recentAvgScore,
    Math.min(stats.analysisCount, 6),
  );
  if (trend) highlights.push(trend);
  if (highlights.length === 0) {
    highlights.push("You stayed lightly active — next month, aim for one analysis or wardrobe add.");
  }
  return highlights.slice(0, 5);
}
