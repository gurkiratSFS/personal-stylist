"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import type { HabitsActionState } from "@/app/habits/actions";

const initial: HabitsActionState = { error: null, message: null };

export function HabitsActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Saving…",
  className,
  variant = "default",
}: {
  action: (
    prev: HabitsActionState,
    formData: FormData,
  ) => Promise<HabitsActionState>;
  children?: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
}) {
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className={className}>
      {children}
      <Button type="submit" disabled={pending} variant={variant} size="sm">
        {pending ? pendingLabel : submitLabel}
      </Button>
      {state.error ? (
        <p className="mt-2 text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="mt-2 text-sm text-muted-foreground">{state.message}</p>
      ) : null}
    </form>
  );
}
