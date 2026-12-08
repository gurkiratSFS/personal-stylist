import { matchingChallengesForEvent } from "@/lib/habits/credit";

const active = [
  {
    userChallengeId: "1",
    challengeId: "c1",
    slug: "weekly-try-combo",
    category: "style",
    cadence: "weekly",
    completionMode: "verified_event",
    verificationEvent: "combination_created",
  },
  {
    userChallengeId: "2",
    challengeId: "c2",
    slug: "weekly-grooming-plan",
    category: "grooming",
    cadence: "weekly",
    completionMode: "verified_event",
    verificationEvent: "grooming_routine_step",
  },
  {
    userChallengeId: "3",
    challengeId: "c3",
    slug: "weekly-style-journal",
    category: "style",
    cadence: "weekly",
    completionMode: "journal",
    verificationEvent: null,
  },
];

describe("matchingChallengesForEvent", () => {
  it("credits only challenges with matching verification_event", () => {
    expect(
      matchingChallengesForEvent("combination_created", active).map(
        (c) => c.slug,
      ),
    ).toEqual(["weekly-try-combo"]);
  });

  it("never auto-credits journal challenges", () => {
    expect(
      matchingChallengesForEvent("outfit_analysis", active),
    ).toHaveLength(0);
  });

  it("credits grooming steps", () => {
    expect(
      matchingChallengesForEvent("grooming_routine_step", active).map(
        (c) => c.slug,
      ),
    ).toEqual(["weekly-grooming-plan"]);
  });
});
