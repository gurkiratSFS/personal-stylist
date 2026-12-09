"use client";

import { useState, useTransition } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";

import { submitFeedbackAction } from "@/app/assistant/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function FeedbackButtons({
  messageId,
  initialRating,
}: {
  messageId: string;
  initialRating?: "up" | "down" | null;
}) {
  const [rating, setRating] = useState<"up" | "down" | null>(
    initialRating ?? null,
  );
  const [pending, startTransition] = useTransition();

  function submit(next: "up" | "down") {
    startTransition(async () => {
      await submitFeedbackAction({ message_id: messageId, rating: next });
      setRating(next);
    });
  }

  return (
    <div className="mt-2 flex items-center gap-1">
      <button
        type="button"
        disabled={pending}
        aria-label="Helpful"
        onClick={() => submit("up")}
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-xs" }),
          rating === "up" && "text-accent",
        )}
      >
        <ThumbsUp />
      </button>
      <button
        type="button"
        disabled={pending}
        aria-label="Not helpful"
        onClick={() => submit("down")}
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon-xs" }),
          rating === "down" && "text-destructive",
        )}
      >
        <ThumbsDown />
      </button>
    </div>
  );
}
