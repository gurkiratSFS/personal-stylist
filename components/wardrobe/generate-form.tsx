"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Sparkles } from "lucide-react";

import {
  generateCombinationsAction,
  type WardrobeActionState,
} from "@/app/wardrobe/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  MAX_GENERATE_COUNT,
  MIN_ITEMS_FOR_GENERATE,
  WARDROBE_OCCASIONS,
} from "@/lib/wardrobe/options";

const initial: WardrobeActionState = { error: null, message: null };

export function GenerateCombinationsForm({
  readyCount,
  visionReady,
}: {
  readyCount: number;
  visionReady: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function onSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await generateCombinationsAction(initial, formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.jobId) {
        router.push(`/wardrobe/pending/${result.jobId}?kind=generate`);
      }
    });
  }

  return (
    <section
      id="generate"
      className="scroll-mt-24 space-y-5 rounded-[1.6rem] border border-accent/30 bg-gradient-to-br from-mist via-background to-mist/40 p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-2 text-xs tracking-[0.18em] text-accent uppercase">
            <Sparkles className="size-3.5" aria-hidden />
            Ready when you are
          </p>
          <h2 className="font-display text-3xl tracking-tight">
            Generate outfits
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">
            AI proposes combinations using only pieces you already own. Favorite
            the ones you like or discard the rest.
          </p>
        </div>
      </div>

      {!visionReady ? (
        <p className="text-sm text-muted-foreground">
          Outfit generation isn’t available right now. You can still build looks
          manually below.
        </p>
      ) : readyCount < MIN_ITEMS_FOR_GENERATE ? (
        <p className="rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          Add at least {MIN_ITEMS_FOR_GENERATE} ready pieces before generating.
          You have {readyCount}
          {readyCount === 1 ? " piece" : " pieces"} ready —{" "}
          {MIN_ITEMS_FOR_GENERATE - readyCount} more to go.
        </p>
      ) : (
        <form action={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="gen_occasion">Occasion</Label>
              <select
                id="gen_occasion"
                name="occasion"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
                defaultValue=""
              >
                <option value="">Any</option>
                {WARDROBE_OCCASIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gen_count">How many</Label>
              <select
                id="gen_count"
                name="count"
                className="h-11 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm"
                defaultValue={String(MAX_GENERATE_COUNT)}
              >
                {Array.from({ length: MAX_GENERATE_COUNT }, (_, i) => i + 1).map(
                  (value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ),
                )}
              </select>
            </div>
          </div>
          <Button type="submit" disabled={isPending} className="min-w-44">
            {isPending ? "Starting…" : "Generate outfits"}
          </Button>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </form>
      )}
    </section>
  );
}
