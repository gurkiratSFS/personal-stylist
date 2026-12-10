"use client";

import { LoaderCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function DeleteIconButton({
  label,
  pending = false,
  onClick,
  className,
  variant = "outline",
  size = "icon-sm",
}: {
  label: string;
  pending?: boolean;
  onClick: () => void;
  className?: string;
  variant?: "outline" | "ghost" | "destructive";
  size?: "icon" | "icon-sm" | "sm";
}) {
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={pending}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        variant === "destructive" || variant === "outline"
          ? "text-destructive hover:text-destructive"
          : null,
        className,
      )}
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : (
        <Trash2 className="size-4" aria-hidden />
      )}
    </Button>
  );
}
