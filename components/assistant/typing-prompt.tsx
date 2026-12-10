"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

const DEFAULT_PROMPTS = [
  "What should I wear to dinner?",
  "Which colors suit this photo?",
  "Build a look from my closet",
  "How do I improve this outfit?",
  "Suggest a grooming routine for the week",
];

function useTypewriter(prompts: readonly string[], enabled = true) {
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!enabled || prompts.length === 0) return;
    const current = prompts[index % prompts.length] ?? "";
    const delay = deleting ? 28 : text === current ? 1600 : 42;

    const timer = window.setTimeout(() => {
      if (!deleting && text === current) {
        setDeleting(true);
        return;
      }
      if (deleting && text.length === 0) {
        setDeleting(false);
        setIndex((value) => (value + 1) % prompts.length);
        return;
      }
      const nextLength = deleting ? text.length - 1 : text.length + 1;
      setText(current.slice(0, nextLength));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [deleting, enabled, index, prompts, text]);

  return { text, index };
}

/** Types a single string once (for chat titles). */
export function TypewriterText({
  text,
  className,
  speed = 28,
}: {
  text: string;
  className?: string;
  speed?: number;
}) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    setShown("");
    if (!text) return;
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) window.clearInterval(timer);
    }, speed);
    return () => window.clearInterval(timer);
  }, [speed, text]);

  return (
    <span className={className}>
      {shown}
      {shown.length < text.length ? (
        <span
          className="ml-0.5 inline-block h-[1em] w-px translate-y-[0.1em] bg-current align-baseline"
          aria-hidden
        />
      ) : null}
    </span>
  );
}

export function TypingPrompt({
  prompts = DEFAULT_PROMPTS,
  className,
  onSelect,
  asPlaceholder = false,
  showCaret = true,
}: {
  prompts?: readonly string[];
  className?: string;
  onSelect?: (prompt: string) => void;
  asPlaceholder?: boolean;
  showCaret?: boolean;
}) {
  const { text, index } = useTypewriter(prompts);

  if (asPlaceholder) {
    return (
      <span
        className={cn(
          "pointer-events-none text-sm leading-normal text-muted-foreground",
          className,
        )}
      >
        {text}
        {showCaret ? (
          <span
            className="ml-0.5 inline-block h-[1.1em] w-px translate-y-[0.12em] bg-muted-foreground align-baseline"
            aria-hidden
          />
        ) : null}
      </span>
    );
  }

  const fullPrompt = prompts[index % prompts.length] ?? text;

  return (
    <button
      type="button"
      onClick={() => onSelect?.(fullPrompt)}
      className={cn(
        "mx-auto max-w-xl text-center font-heading text-2xl leading-snug text-ink transition hover:text-accent sm:text-3xl",
        className,
      )}
    >
      {text}
      <span
        className="ml-0.5 inline-block h-[0.9em] w-0.5 translate-y-[0.08em] bg-ink align-baseline"
        aria-hidden
      />
    </button>
  );
}

export function TypingPlaceholder({
  prompts,
  value,
  focused = false,
  className,
}: {
  prompts?: readonly string[];
  value: string;
  focused?: boolean;
  className?: string;
}) {
  if (value) return null;
  return (
    <TypingPrompt
      prompts={prompts}
      asPlaceholder
      // One caret only: hide fake caret while the real input caret is visible.
      showCaret={!focused}
      className={cn(
        "absolute top-0 left-0 flex h-10 items-center px-2",
        className,
      )}
    />
  );
}
