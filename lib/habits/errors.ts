export class HabitsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HabitsError";
  }
}

const DIAGNOSTIC_PATTERNS = [
  /\bdiagnos/i,
  /\binfection\b/i,
  /\bdermatitis\b/i,
  /\btreat(s|ment|ing)?\b/i,
  /\bprescription\b/i,
  /\bmedic(al|ine|ation)\b/i,
];

export function containsDiagnosticLanguage(text: string): boolean {
  return DIAGNOSTIC_PATTERNS.some((pattern) => pattern.test(text));
}

export function assertNonDiagnosticCopy(text: string) {
  if (containsDiagnosticLanguage(text)) {
    throw new HabitsError(
      "Guidance must stay practice-focused — not medical or diagnostic advice.",
    );
  }
}

export function toUserFacingHabitsError(error: unknown): string {
  if (error instanceof HabitsError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Something went wrong with Habits. Please try again.";
}
