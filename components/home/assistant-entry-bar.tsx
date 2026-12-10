"use client";

import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AssistantEntryBar() {
  const router = useRouter();
  const [draft, setDraft] = useState("");

  function openAssistant(event?: React.FormEvent) {
    event?.preventDefault();
    const text = draft.trim();
    const href = text
      ? `/assistant?draft=${encodeURIComponent(text.slice(0, 500))}`
      : "/assistant";
    router.push(href);
  }

  return (
    <section className="rounded-[1.4rem] border border-accent/25 bg-mist/60 px-4 py-4 sm:px-5">
      <form
        onSubmit={openAssistant}
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border border-border bg-background px-3 py-2 shadow-sm">
          <Sparkles className="size-4 shrink-0 text-accent" aria-hidden />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Ask your stylist anything…"
            aria-label="Ask the AI assistant"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          type="submit"
          className={cn(buttonVariants(), "shrink-0 sm:w-auto")}
        >
          Open assistant
        </button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">
        Outfit ideas, color advice, closet looks — opens a fresh chat when you’re ready.
      </p>
    </section>
  );
}
