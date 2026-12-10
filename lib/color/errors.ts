const FRIENDLY_ERROR =
  "We couldn’t finish this color analysis right now. Please try again in a moment.";

const FRIENDLY_BUSY =
  "Our color analysis service is busy right now. Please try again in a moment.";

const FRIENDLY_UNAVAILABLE =
  "Color analysis isn’t available right now. You can still explore palettes manually.";

const FRIENDLY_INVALID =
  "We couldn’t validate the color report. Please try analyzing again.";

const INTERNAL_CODES = new Set([
  "invalid_model_response",
  "invalid_job_input",
  "photo_not_found",
  "consent_denied",
  "missing_key",
  "job_not_found",
  "analysis_failed",
]);

export type UserFacingColorError = {
  title: string;
  message: string;
  retryable: boolean;
};

export function toUserFacingColorErrorDetails(
  error: string | null | undefined,
): UserFacingColorError {
  if (!error?.trim()) {
    return {
      title: "Analysis didn’t finish",
      message: FRIENDLY_ERROR,
      retryable: true,
    };
  }

  const normalized = error.trim();

  if (normalized === "missing_key") {
    return {
      title: "Temporarily unavailable",
      message: FRIENDLY_UNAVAILABLE,
      retryable: false,
    };
  }

  if (normalized === "consent_denied") {
    return {
      title: "Consent needed",
      message:
        "AI processing consent is required before we can estimate your color profile.",
      retryable: false,
    };
  }

  if (normalized === "invalid_model_response") {
    return {
      title: "Couldn’t validate report",
      message: FRIENDLY_INVALID,
      retryable: true,
    };
  }

  if (
    /quota|resource[_ ]?exhausted|exceeded your current quota|rate.?limit|429|free[_ ]?tier|Failed after \d+ attempts|AI_APICallError|billing details/i.test(
      normalized,
    )
  ) {
    return {
      title: "Temporarily unavailable",
      message:
        "We've hit a temporary usage limit. Please try again in a little while.",
      retryable: true,
    };
  }

  if (
    /high demand|overloaded|capacity|503|busy/i.test(
      normalized,
    )
  ) {
    return {
      title: "Service is busy",
      message: FRIENDLY_BUSY,
      retryable: true,
    };
  }

  if (INTERNAL_CODES.has(normalized)) {
    return {
      title: "Analysis didn’t finish",
      message: FRIENDLY_ERROR,
      retryable: true,
    };
  }

  if (
    /gemini|openai|anthropic|generativelanguage|models\/|api key|GOOGLE_|Bearer /i.test(
      normalized,
    )
  ) {
    return {
      title: "Analysis didn’t finish",
      message: FRIENDLY_ERROR,
      retryable: true,
    };
  }

  if (/consent|photo|JPEG|PNG|WebP|8 MB|storage|vault/i.test(normalized)) {
    return {
      title: "Check your details",
      message: normalized,
      retryable: false,
    };
  }

  return {
    title: "Analysis didn’t finish",
    message: FRIENDLY_ERROR,
    retryable: true,
  };
}

export function toUserFacingColorError(error: string | null | undefined) {
  return toUserFacingColorErrorDetails(error).message;
}

export function toUserFacingColorUnavailableMessage() {
  return FRIENDLY_UNAVAILABLE;
}
