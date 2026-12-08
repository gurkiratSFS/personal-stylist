"use client";

import { useActionState, useEffect } from "react";
import { Bookmark } from "lucide-react";

import {
  saveInspirationAction,
  unsaveInspirationAction,
  type DiscoverActionState,
} from "@/app/discover/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const initial: DiscoverActionState = { error: null, message: null };

export function SaveInspirationButton({
  trendId,
  saved,
  className,
}: {
  trendId: string;
  saved: boolean;
  className?: string;
}) {
  const action = saved ? unsaveInspirationAction : saveInspirationAction;
  const [state, formAction, pending] = useActionState(action, initial);

  useEffect(() => {
    if (state.error) console.error(state.error);
  }, [state.error]);

  return (
    <form action={formAction} className={className}>
      <input type="hidden" name="trend_id" value={trendId} />
      <button
        type="submit"
        disabled={pending}
        className={cn(
          buttonVariants({ variant: saved ? "secondary" : "outline", size: "sm" }),
          "gap-1.5",
        )}
        aria-pressed={saved}
      >
        <Bookmark
          className={cn("size-3.5", saved && "fill-current")}
          aria-hidden
        />
        {pending ? "…" : saved ? "Saved" : "Save"}
      </button>
      {state.error ? (
        <p className="mt-1 text-xs text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}
