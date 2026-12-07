"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import {
  applyColorCorrectionsAction,
  applyUndertoneToAppearanceAction,
  type ColorActionState,
} from "@/app/color/actions";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { COLOR_UNDERTONES } from "@/lib/color/options";

const initialState: ColorActionState = { error: null, message: null };

export function ColorCorrectionForm({
  currentUndertone,
  hasOverride,
}: {
  currentUndertone: string;
  hasOverride: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    applyColorCorrectionsAction,
    initialState,
  );
  const [appearanceMessage, setAppearanceMessage] = useState<string | null>(
    null,
  );
  const [appearanceError, setAppearanceError] = useState<string | null>(null);
  const [isAppearancePending, startAppearance] = useTransition();

  useEffect(() => {
    if (state.message) {
      router.refresh();
    }
  }, [state.message, router]);

  function onApplyAppearance() {
    setAppearanceError(null);
    setAppearanceMessage(null);
    startAppearance(async () => {
      const result = await applyUndertoneToAppearanceAction();
      if (result.error) {
        setAppearanceError(result.error);
        return;
      }
      setAppearanceMessage(result.message);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="undertone_override">Correct undertone</Label>
          <select
            id="undertone_override"
            name="undertone_override"
            defaultValue={currentUndertone}
            className="h-11 w-full max-w-sm rounded-lg border border-input bg-transparent px-2.5 text-sm"
          >
            {COLOR_UNDERTONES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes (optional)</Label>
          <textarea
            id="notes"
            name="notes"
            rows={3}
            maxLength={500}
            className="w-full max-w-xl rounded-lg border border-input bg-transparent px-3 py-2 text-sm"
            placeholder="Lighting was cool / I prefer warmer clothes…"
          />
        </div>
        {(state.error || state.message) && (
          <p
            className={`text-sm ${state.error ? "text-destructive" : "text-muted-foreground"}`}
            role={state.error ? "alert" : undefined}
          >
            {state.error || state.message}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save correction"}
          </Button>
          {hasOverride ? (
            <Button
              type="submit"
              name="clear_override"
              value="true"
              variant="outline"
              disabled={pending}
            >
              Clear override
            </Button>
          ) : null}
        </div>
      </form>

      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Appearance preferences stay manual. Optionally copy your effective
          undertone into Profile → Appearance.
        </p>
        {(appearanceError || appearanceMessage) && (
          <p
            className={`text-sm ${appearanceError ? "text-destructive" : "text-muted-foreground"}`}
            role={appearanceError ? "alert" : undefined}
          >
            {appearanceError || appearanceMessage}
          </p>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={isAppearancePending}
          onClick={onApplyAppearance}
        >
          {isAppearancePending
            ? "Updating…"
            : "Update appearance preference"}
        </Button>
      </div>
    </div>
  );
}
