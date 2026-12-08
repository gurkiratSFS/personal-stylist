const DIAGNOSTIC_PATTERNS = [
  /\bdiagnos/i,
  /\bdermatitis\b/i,
  /\bpsoriasis\b/i,
  /\beczema\b/i,
  /\bcancer\b/i,
  /\binfection\b/i,
  /\bdisease\b/i,
  /\bprescription\b/i,
  /\bmedical condition\b/i,
  /\btreat(s|ing|ment)?\b.*\b(disease|disorder|infection)\b/i,
];

export function containsDiagnosticLanguage(text: string) {
  return DIAGNOSTIC_PATTERNS.some((pattern) => pattern.test(text));
}

export function assertNonDiagnosticCopy(text: string, field = "copy") {
  if (containsDiagnosticLanguage(text)) {
    throw new Error(
      `${field} must stay guidance-only — no medical diagnosis language.`,
    );
  }
}

export function toUserFacingGroomingUnavailableMessage() {
  return "Grooming suggestions need a Gemini API key on the server. Previews also need an image-capable model.";
}

export function toUserFacingGroomingError(raw: string | null | undefined) {
  const message = (raw ?? "").trim();
  if (!message) {
    return {
      title: "Grooming didn’t finish",
      message: "Please try again in a moment.",
      retryable: true,
    };
  }
  if (message === "missing_key" || message.includes("API key")) {
    return {
      title: "Setup required",
      message: toUserFacingGroomingUnavailableMessage(),
      retryable: false,
    };
  }
  if (message === "invalid_model_response") {
    return {
      title: "Couldn’t validate suggestions",
      message: "The model response didn’t pass our safety checks. Try again.",
      retryable: true,
    };
  }
  if (message === "preview_failed" || message.includes("image")) {
    return {
      title: "Preview unavailable",
      message:
        "We couldn’t generate a simulation preview. Written suggestions still apply when available.",
      retryable: true,
    };
  }
  if (message === "consent_denied") {
    return {
      title: "Consent required",
      message: "AI processing consent is required before grooming analysis.",
      retryable: false,
    };
  }
  return {
    title: "Grooming didn’t finish",
    message: "Please try again in a moment.",
    retryable: true,
  };
}

export function toUserFacingGroomingErrorDetails(
  raw: string | null | undefined,
) {
  return toUserFacingGroomingError(raw);
}
