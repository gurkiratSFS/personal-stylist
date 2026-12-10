"use client";

import { useId, useState, useTransition } from "react";
import { LogOut } from "lucide-react";

import { signOut } from "@/app/auth/actions";
import {
  AppModalBody,
  AppModalHeader,
  AppModalShell,
} from "@/components/ui/app-modal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SignOutButton({
  collapsed = false,
  className,
  fullWidth = false,
}: {
  collapsed?: boolean;
  className?: string;
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const titleId = useId();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className={cn(
          collapsed && "w-full px-0",
          fullWidth && "w-full gap-2",
          className,
        )}
        title="Sign out"
        aria-label="Sign out"
        onClick={() => setOpen(true)}
      >
        <LogOut className="size-4" />
        {collapsed ? null : "Sign out"}
      </Button>

      <AppModalShell
        open={open}
        onClose={() => (pending ? undefined : setOpen(false))}
        labelledBy={titleId}
        size="md"
        closeLabel="Cancel sign out"
      >
        <AppModalHeader>
          <div>
            <p className="text-xs tracking-[0.18em] text-accent uppercase">
              Account
            </p>
            <h2
              id={titleId}
              className="mt-1 font-display text-2xl tracking-tight"
            >
              Sign out?
            </h2>
          </div>
        </AppModalHeader>
        <AppModalBody className="space-y-5">
          <p className="text-sm text-muted-foreground">
            You’ll need to sign in again to open your wardrobe, reports, and
            assistant chats.
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={pending}
              onClick={() => {
                startTransition(async () => {
                  await signOut();
                });
              }}
            >
              {pending ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </AppModalBody>
      </AppModalShell>
    </>
  );
}
