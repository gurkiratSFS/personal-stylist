/**
 * Map provider / SDK errors to copy safe for signed-in end users.
 * Never leak model ids, quota metric names, billing URLs, or raw upstream text.
 */

export const FRIENDLY_AI_QUOTA =
  "We've hit a temporary usage limit. Please try again in a little while.";

export const FRIENDLY_AI_BUSY =
  "Our AI stylist is busy right now. Please try again in a moment.";

export const FRIENDLY_AI_UNAVAILABLE =
  "The AI stylist isn’t available right now. Please try again later.";

export const FRIENDLY_AI_GENERIC =
  "Something went wrong with the AI stylist. Please try again.";

function asMessage(error: unknown): string {
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === "string") return message;
  }
  return "";
}

export function isAiQuotaError(error: unknown): boolean {
  const message = asMessage(error);
  return /quota|resource[_ ]?exhausted|exceeded your current quota|rate.?limit|429|free[_ ]?tier|generate_content_free_tier|billing details|ai\.dev\/rate-limit|aistudio\.google\.com\/docs\/rate-limits|Failed after \d+ attempts/i.test(
    message,
  );
}

export function toUserFacingAiError(error: unknown): string {
  const message = asMessage(error);

  if (isAiQuotaError(message)) {
    return FRIENDLY_AI_QUOTA;
  }

  if (
    /high demand|spikes in demand|try again later|overloaded|capacity|503|temporarily unavailable|busy/i.test(
      message,
    )
  ) {
    return FRIENDLY_AI_BUSY;
  }

  if (
    /incorrect api key|invalid.*api key|unauthorized|API_KEY_INVALID|not configured/i.test(
      message,
    )
  ) {
    return FRIENDLY_AI_UNAVAILABLE;
  }

  if (
    /gemini|openai|anthropic|generativelanguage|models\/|AI_APICallError|GOOGLE_|Bearer |xai/i.test(
      message,
    )
  ) {
    return FRIENDLY_AI_GENERIC;
  }

  if (!message.trim()) {
    return FRIENDLY_AI_GENERIC;
  }

  // Keep short, already-safe app messages; scrub long provider dumps.
  if (message.length > 160 || /https?:\/\//i.test(message)) {
    return FRIENDLY_AI_GENERIC;
  }

  return message;
}
