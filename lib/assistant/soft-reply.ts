import {
  FRIENDLY_AI_BUSY,
  FRIENDLY_AI_QUOTA,
  FRIENDLY_AI_UNAVAILABLE,
  isAiQuotaError,
  toUserFacingAiError,
} from "@/lib/ai/user-facing-errors";

export function isSoftAssistantError(message: string) {
  const normalized = message.trim();
  if (!normalized) return false;
  if (
    normalized === FRIENDLY_AI_QUOTA ||
    normalized === FRIENDLY_AI_BUSY ||
    normalized === FRIENDLY_AI_UNAVAILABLE
  ) {
    return true;
  }
  return (
    isAiQuotaError(normalized) ||
    /temporary usage limit|busy right now|isn’t available right now|isn't available right now/i.test(
      normalized,
    )
  );
}

function mentionsAnalyze(toolNames: string[]) {
  return toolNames.some((name) => /analyze/i.test(name.replace(/_/g, " ")));
}

/** One stable chat sentence for soft AI failures (quota/busy/unavailable). */
export function softAssistantChatCopy(
  error: unknown,
  toolNames: string[] = [],
) {
  const friendly = toUserFacingAiError(error);
  if (mentionsAnalyze(toolNames) && isSoftAssistantError(friendly)) {
    return `I couldn’t finish the styling review just now — ${friendly.replace(/\.$/, "")}. Your photo should still be in Analyze drafts under Needs attention; open that and retry in a little while.`;
  }
  if (isSoftAssistantError(friendly)) {
    return friendly;
  }
  return "I couldn’t generate a reply just now. Please try again in a moment.";
}

export function toolNamesFromParts(
  parts: Array<{ type?: string; toolName?: string }>,
) {
  const names: string[] = [];
  for (const part of parts) {
    if (typeof part.toolName === "string") {
      names.push(part.toolName);
      continue;
    }
    if (typeof part.type === "string" && part.type.startsWith("tool-")) {
      names.push(part.type.replace(/^tool-/, ""));
    }
  }
  return names;
}
