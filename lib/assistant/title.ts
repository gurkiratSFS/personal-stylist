const FILLER_PREFIX =
  /^(hey|hi|hello|please|pls|can you|could you|would you|will you|i want to|i need to|i'd like to|i would like to|help me|tell me|show me|give me|what about|quick question[:\s]*)\s+/i;

const TRAILING_FILLER =
  /\s+(please|thanks|thank you|thx|asap)\.?$/i;

const INTENT_PATTERNS: Array<{ match: RegExp; title: string | ((m: RegExpMatchArray) => string) }> = [
  {
    match: /\b(what (should|can|do) i wear|outfit for|dress for|wear to|look for)\b(.{0,40})/i,
    title: (m) => {
      const tail = cleanClause(m[0]).replace(/^(what (should|can|do) i wear|outfit for|dress for|wear to|look for)\s*/i, "");
      return tail ? `Outfit for ${titleCase(tail)}` : "Outfit advice";
    },
  },
  {
    match: /\b(analyze|rate|review|check)\b.{0,20}\b(outfit|look|fit)\b/i,
    title: "Analyze my outfit",
  },
  {
    match: /\b(wardrobe|closet|what (do )?i (own|have)|pieces? in my)\b/i,
    title: "Wardrobe check",
  },
  {
    match: /\b(try[- ]?on|combination|pair(ing)?|match(ing)?)\b/i,
    title: "Style a combination",
  },
  {
    match: /\b(color|colours?|undertone|palette|season)\b/i,
    title: "Color advice",
  },
  {
    match: /\b(grooming|hair(cut|style)?|beard|barber|fade)\b/i,
    title: "Grooming advice",
  },
  {
    match: /\b(shop|buy|find|recommend).{0,30}\b(shoe|sneaker|shirt|jean|jacket|belt|watch|product)\w*\b/i,
    title: "Shopping help",
  },
  {
    match: /\b(trend|trending|in style|fashion week)\b/i,
    title: "Trend ideas",
  },
  {
    match: /\b(plan|calendar|schedule).{0,20}\b(week|look|outfit)\b/i,
    title: "Plan my looks",
  },
];

function cleanClause(value: string) {
  return value
    .replace(/\s+/g, " ")
    .replace(/["'`]/g, "")
    .replace(FILLER_PREFIX, "")
    .replace(TRAILING_FILLER, "")
    .replace(/^[^\p{L}\p{N}]+/u, "")
    .replace(/[^\p{L}\p{N}]+$/u, "")
    .trim();
}

function titleCase(value: string) {
  return value
    .split(" ")
    .filter(Boolean)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (
        index > 0 &&
        ["a", "an", "the", "and", "or", "for", "to", "of", "in", "on", "with"].includes(lower)
      ) {
        return lower;
      }
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function firstMeaningfulChunk(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return "";

  // Prefer the first question or sentence.
  const sentence = normalized.split(/(?<=[?.!])\s+/)[0] ?? normalized;
  return cleanClause(sentence);
}

function truncateAtWord(value: string, max = 48) {
  if (value.length <= max) return value;
  const sliced = value.slice(0, max);
  const boundary = sliced.lastIndexOf(" ");
  const clipped = (boundary > 18 ? sliced.slice(0, boundary) : sliced).trim();
  return clipped.replace(/[,:;.-]+$/, "") || value.slice(0, max).trim();
}

/**
 * Build a short sidebar title from the first user message.
 * Prefers intent labels, then a cleaned first clause — never a raw dump.
 */
export function deriveConversationTitle(raw: string) {
  const source = raw.replace(/\s+/g, " ").trim();
  if (!source) return "New chat";

  for (const rule of INTENT_PATTERNS) {
    const matched = source.match(rule.match);
    if (!matched) continue;
    const titled =
      typeof rule.title === "function" ? rule.title(matched) : rule.title;
    const cleaned = truncateAtWord(cleanClause(titled));
    if (cleaned) return cleaned;
  }

  let clause = firstMeaningfulChunk(source);
  if (!clause) return "New chat";

  // Turn leading verbs into a compact topic where possible.
  clause = clause
    .replace(/^(how (do|can|should) i)\s+/i, "")
    .replace(/^(what's|whats|what is|what are)\s+/i, "");

  const titled = titleCase(clause);
  return truncateAtWord(titled) || "New chat";
}
