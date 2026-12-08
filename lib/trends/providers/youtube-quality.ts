/** Heuristics to keep Discover free of low-signal YouTube spam. */

const SPAM_TITLE_PATTERNS = [
  /amazing\s+hair\s+cutting\s+transformation/i,
  /professional\s+barber\s+skills/i,
  /trending\s+hairstyle\s*202\d/i,
  /hair\s+cutting\s+transformation/i,
  /barber\s+skills\s*\|\s*trending/i,
  /#shorts/i,
  /for\s+sale[^\w]/i,
  /festive\s+sale/i,
  /premium\s+quality\s+branded/i,
  /watches\s*,\s*sunglasses\s*,\s*handbags/i,
  /trimmers?\s+for\s+every\s+budget/i,
  /best\s+trimmer/i,
  /trimmer\s+under\s+\d+/i,
  /stop\s+now[!！]/i,
];

const LOW_SIGNAL_EMOJI = /[\u{1F488}\u{2702}\u{FE0F}\u{1F3A8}\u{2728}\u{1F525}\u{1F4A5}]/u;

export type YoutubeQualitySignals = {
  title: string;
  description?: string;
  viewCount?: number;
  likeCount?: number;
  durationSeconds?: number;
  category?: string;
};

export function countPipeSegments(title: string) {
  return title.split("|").map((p) => p.trim()).filter(Boolean).length;
}

export function isLowQualityYoutubeTitle(title: string) {
  const trimmed = title.trim();
  if (!trimmed) return true;
  if (SPAM_TITLE_PATTERNS.some((pattern) => pattern.test(trimmed))) return true;
  if (LOW_SIGNAL_EMOJI.test(trimmed) && countPipeSegments(trimmed) >= 2) {
    return true;
  }
  // Keyword-stuffed pipe farms: "A | B | C | D"
  if (countPipeSegments(trimmed) >= 3) return true;
  // Extreme emoji density
  const emojiMatches = trimmed.match(/\p{Extended_Pictographic}/gu) ?? [];
  if (emojiMatches.length >= 3) return true;
  return false;
}

export function meetsYoutubeQualityThreshold(
  signals: YoutubeQualitySignals,
  options?: { minViews?: number },
) {
  if (isLowQualityYoutubeTitle(signals.title)) return false;

  const minViews = options?.minViews ?? (signals.category === "grooming" ? 25_000 : 8_000);
  if (typeof signals.viewCount === "number" && signals.viewCount < minViews) {
    return false;
  }

  // Prefer real mid-form videos; reject under ~2 minutes even if API said medium.
  if (
    typeof signals.durationSeconds === "number" &&
    signals.durationSeconds > 0 &&
    signals.durationSeconds < 120
  ) {
    return false;
  }

  return true;
}

/** Collapse near-duplicate clickbait farms that share the same stem. */
export function normalizeTitleKey(title: string) {
  return title
    .toLowerCase()
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\b20\d{2}\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 48);
}

export function dedupeByTitleKey<T extends { title: string }>(items: T[]) {
  const seen = new Set<string>();
  const kept: T[] = [];
  for (const item of items) {
    const key = normalizeTitleKey(item.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    kept.push(item);
  }
  return kept;
}

export function parseIso8601DurationSeconds(value: string | undefined) {
  if (!value) return undefined;
  const match = value.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return undefined;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}
