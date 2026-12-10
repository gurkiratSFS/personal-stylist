"use client";

import { useActionState } from "react";

import {
  changePasswordAction,
  type AuthActionState,
} from "@/app/auth/actions";
import { PasswordField } from "@/components/auth/password-field";
import { Button } from "@/components/ui/button";

const initial: AuthActionState = { error: null, message: null };

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(
    changePasswordAction,
    initial,
  );

  return (
    <form action={formAction} className="mt-8 space-y-4 border-t border-border pt-6">
      <div>
        <h3 className="font-display text-xl tracking-tight">Password</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Confirm your current password, then choose a new one.
        </p>
      </div>

      <PasswordField
        id="current_password"
        name="current_password"
        label="Current password"
        autoComplete="current-password"
      />
      <PasswordField
        id="new_password"
        name="password"
        label="New password"
        autoComplete="new-password"
      />
      <PasswordField
        id="confirm_password"
        name="confirm_password"
        label="Confirm new password"
        autoComplete="new-password"
      />

      <Button type="submit" disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>

      {state.error ? (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p className="text-sm text-muted-foreground" role="status">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
