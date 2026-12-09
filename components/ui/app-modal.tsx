"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";

/**
 * Mobile-safe modal shell:
 * - portals to document.body (avoids overflow clipping from AppShell main)
 * - uses dvh + safe-area insets so sheets aren’t cut by browser chrome
 * - flex body with min-h-0 so inner content scrolls instead of overflowing
 */
export function AppModalShell({
  open,
  onClose,
  labelledBy,
  children,
  className,
  size = "lg",
  closeLabel = "Close dialog",
}: {
  open: boolean;
  onClose: () => void;
  labelledBy?: string;
  children: React.ReactNode;
  className?: string;
  size?: "md" | "lg";
  closeLabel?: string;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] flex justify-center",
        "items-end px-0",
        "pt-[max(0.75rem,env(safe-area-inset-top,0px))]",
        "pb-[env(safe-area-inset-bottom,0px)]",
        "sm:items-center sm:p-6",
      )}
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/55"
        aria-label={closeLabel}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          "relative z-10 flex w-full min-h-0 flex-col overflow-hidden",
          "max-h-[calc(100dvh-1.5rem-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px))]",
          "rounded-t-[1.5rem] border border-border bg-background shadow-xl",
          "sm:max-h-[min(90dvh,56rem)] sm:rounded-[1.5rem]",
          size === "lg" ? "sm:max-w-2xl" : "sm:max-w-lg",
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function AppModalHeader({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function AppModalBody({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-5 py-5",
        className,
      )}
    >
      {children}
    </div>
  );
}
