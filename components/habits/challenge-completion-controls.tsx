import Link from "next/link";

import { completeJournalChallengeAction } from "@/app/habits/actions";
import { HabitsActionForm } from "@/components/habits/habits-action-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type ChallengeMeta = {
  completion_mode?: string | null;
  action_href?: string | null;
  action_label?: string | null;
  points_reward?: number | null;
};

export function ChallengeCompletionControls({
  userChallengeId,
  challenge,
}: {
  userChallengeId: string;
  challenge: ChallengeMeta | null;
}) {
  const mode = challenge?.completion_mode ?? "verified_event";
  const href = challenge?.action_href || "/habits";
  const label = challenge?.action_label || "Continue in the app";

  if (mode === "journal") {
    return (
      <HabitsActionForm
        action={completeJournalChallengeAction}
        submitLabel="Log note"
        pendingLabel="Saving…"
        className="w-full max-w-sm space-y-2"
        variant="outline"
      >
        <input type="hidden" name="user_challenge_id" value={userChallengeId} />
        <label className="block text-xs text-muted-foreground" htmlFor={`note-${userChallengeId}`}>
          Short practice note (required)
        </label>
        <textarea
          id={`note-${userChallengeId}`}
          name="journal_note"
          required
          maxLength={400}
          rows={2}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          placeholder="What felt good about today’s look or routine?"
        />
      </HabitsActionForm>
    );
  }

  return (
    <div className="space-y-1 text-right">
      <Link href={href} className={cn(buttonVariants({ size: "sm" }))}>
        {label}
      </Link>
      <p className="text-xs text-muted-foreground">
        Completes automatically when you do this — no free Complete button.
      </p>
    </div>
  );
}
