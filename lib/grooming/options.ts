export const GROOMING_CONFIDENCE = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
] as const;

export const GROOMING_SUGGESTION_KINDS = [
  { value: "hair", label: "Hair" },
  { value: "beard", label: "Beard" },
  { value: "combined", label: "Hair + beard" },
] as const;

export const GROOMING_ROUTINE_CATEGORIES = [
  { value: "skincare", label: "Skincare" },
  { value: "haircare", label: "Haircare" },
  { value: "grooming", label: "Grooming" },
] as const;

export const HAIR_LENGTHS = [
  { value: "buzz", label: "Buzz" },
  { value: "short", label: "Short" },
  { value: "medium", label: "Medium" },
  { value: "long", label: "Long" },
] as const;

export const PREVIEW_SIMULATION_LABEL =
  "Simulation — keep the face recognizable; not a guaranteed real-world result.";

export function optionValues<T extends readonly { value: string }[]>(
  options: T,
): T[number]["value"][] {
  return options.map((option) => option.value);
}

export function labelFor(
  options: readonly { value: string; label: string }[],
  value: string | null | undefined,
) {
  if (!value) return null;
  return options.find((option) => option.value === value)?.label ?? value;
}
