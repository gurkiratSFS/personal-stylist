"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle, SendHorizontal, Sparkles } from "lucide-react";

import {
  pollOutfitJob,
  postFollowUpAction,
  type OutfitActionState,
} from "@/app/outfits/actions";
import { TypingPlaceholder } from "@/components/assistant/typing-prompt";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const initialState: OutfitActionState = { error: null, message: null };

const FOLLOW_UP_PROMPTS = [
  "Would a leather belt tighten this for dinner?",
  "What footwear would elevate this look?",
  "How should I layer this for cooler weather?",
  "Does this work for a casual Friday?",
] as const;

export type FollowUpItem = {
  id: string;
  question: string;
  answer: string | null;
  created_at: string;
};

export function FollowUpThread({
  analysisId,
  items,
  visionReady,
}: {
  analysisId: string;
  items: FollowUpItem[];
  visionReady: boolean;
}) {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<FollowUpItem | null>(null);
  const handledJobRef = useRef<string | null>(null);
  const lastQuestionRef = useRef("");
  const [state, formAction, pending] = useActionState(
    postFollowUpAction,
    initialState,
  );

  const waiting = pending || Boolean(activeJobId);
  const displayItems =
    optimistic && !items.some((item) => item.id === optimistic.id)
      ? [...items, optimistic]
      : items;

  useEffect(() => {
    if (state.error) {
      console.error("[follow-up]", state.error);
      setLocalError(state.error);
      setActiveJobId(null);
      setOptimistic(null);
      return;
    }

    if (state.jobId && state.jobId !== handledJobRef.current) {
      setActiveJobId(state.jobId);
      setLocalError(null);
      if (state.followUpId) {
        setOptimistic((current) => ({
          id: state.followUpId!,
          question: current?.question || lastQuestionRef.current || "…",
          answer: null,
          created_at: current?.created_at ?? new Date().toISOString(),
        }));
      }
    }
  }, [state.error, state.jobId, state.followUpId]);

  useEffect(() => {
    if (!activeJobId) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let attempts = 0;

    async function tick() {
      try {
        const result = await pollOutfitJob(activeJobId!);
        if (cancelled) return;

        if (result.status === "succeeded") {
          handledJobRef.current = activeJobId;
          setActiveJobId(null);
          setOptimistic(null);
          setQuestion("");
          router.refresh();
          return;
        }

        if (result.status === "failed") {
          const message =
            result.error ||
            result.errorTitle ||
            "The stylist couldn’t answer that. Try again.";
          console.error("[follow-up] job failed", activeJobId, message);
          handledJobRef.current = activeJobId;
          setLocalError(message);
          setActiveJobId(null);
          setOptimistic(null);
          router.refresh();
          return;
        }

        attempts += 1;
        if (attempts > 60) {
          const timeoutMessage =
            "This is taking too long. Check your connection and try again.";
          console.error("[follow-up] poll timeout", activeJobId);
          setLocalError(timeoutMessage);
          setActiveJobId(null);
          return;
        }

        timer = setTimeout(tick, 1500);
      } catch (error) {
        if (cancelled) return;
        const message =
          error instanceof Error
            ? error.message
            : "Could not check follow-up status.";
        console.error("[follow-up] poll error", error);
        setLocalError(message);
        setActiveJobId(null);
      }
    }

    void tick();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [activeJobId, router]);

  function onSubmit(formData: FormData) {
    const text = String(formData.get("question") ?? "").trim();
    if (!text) return;
    lastQuestionRef.current = text;
    setLocalError(null);
    setQuestion("");
    setOptimistic({
      id: `local-${crypto.randomUUID()}`,
      question: text,
      answer: null,
      created_at: new Date().toISOString(),
    });
    formAction(formData);
  }

  return (
    <section className="overflow-hidden rounded-[1.5rem] border border-accent/25 bg-card shadow-sm">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Sparkles className="size-4 text-accent" aria-hidden />
        <div>
          <p className="text-sm font-medium">Ask about this report</p>
          <p className="text-xs text-muted-foreground">
            Same feel as your assistant — answers stay on this look.
          </p>
        </div>
      </div>

      <div className="max-h-[22rem] min-h-[10rem] space-y-4 overflow-y-auto px-4 py-4">
        {displayItems.length === 0 && !waiting ? (
          <p className="text-center text-sm text-muted-foreground">
            Ask about footwear swaps, layering, or occasion fit.
          </p>
        ) : (
          displayItems.map((item, index) => {
            const isLast = index === displayItems.length - 1;
            const showThinking = !item.answer && isLast && waiting;
            return (
              <div key={item.id} className="space-y-3">
                <article className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground">
                    {item.question}
                  </div>
                </article>
                {item.answer ? (
                  <article className="flex justify-start">
                    <div className="max-w-[85%] rounded-2xl bg-mist px-4 py-3 text-sm text-foreground">
                      {item.answer}
                    </div>
                  </article>
                ) : showThinking ? (
                  <article className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl bg-mist px-4 py-3 text-sm text-muted-foreground">
                      <LoaderCircle className="size-3.5 animate-spin" />
                      Stylist is typing…
                    </div>
                  </article>
                ) : null}
              </div>
            );
          })
        )}
      </div>

      <form action={onSubmit} className="border-t border-border px-3 py-3">
        <input type="hidden" name="analysis_id" value={analysisId} />
        <div className="relative flex items-end gap-2 rounded-2xl border border-border bg-background px-2 py-2 shadow-sm">
          <div className="relative min-h-10 flex-1">
            <TypingPlaceholder
              prompts={FOLLOW_UP_PROMPTS}
              value={question}
              focused={focused}
            />
            <textarea
              name="question"
              rows={1}
              required
              disabled={!visionReady || waiting}
              value={question}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              className={cn(
                "max-h-28 min-h-10 w-full resize-none bg-transparent px-2 py-2 text-sm leading-normal outline-none",
                !question && focused && "caret-transparent",
              )}
              aria-label="Ask about this report"
            />
          </div>
          <button
            type="submit"
            disabled={!visionReady || waiting || !question.trim()}
            className={cn(buttonVariants({ size: "icon" }))}
            aria-label="Send follow-up"
          >
            {waiting ? (
              <LoaderCircle className="animate-spin" />
            ) : (
              <SendHorizontal />
            )}
          </button>
        </div>
        {localError ? (
          <p className="mt-2 text-sm text-destructive" role="alert">
            {localError}
          </p>
        ) : null}
        {!visionReady ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Follow-ups need analysis configured.
          </p>
        ) : null}
      </form>
    </section>
  );
}
