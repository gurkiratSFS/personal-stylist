"use client";

import { useActionState } from "react";

import {
  setShoppingEmailOptInAction,
  type ShoppingActionState,
} from "@/app/shopping/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const initial: ShoppingActionState = { error: null, message: null };

export function ShoppingEmailOptInForm({ optedIn }: { optedIn: boolean }) {
  const [state, formAction, pending] = useActionState(
    setShoppingEmailOptInAction,
    initial,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-center gap-3">
      <input
        type="hidden"
        name="shopping_recs_email_opt_in"
        value={optedIn ? "false" : "true"}
      />
      <button
        type="submit"
        disabled={pending}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        {pending
          ? "Saving…"
          : optedIn
            ? "Disable email picks"
            : "Email me weekly picks"}
      </button>
      {state.message ? (
        <p className="text-xs text-muted-foreground">{state.message}</p>
      ) : null}
      {state.error ? (
        <p className="text-xs text-destructive">{state.error}</p>
      ) : null}
    </form>
  );
}
