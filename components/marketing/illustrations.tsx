import Image from "next/image";

import { IllustrationMotion } from "@/components/marketing/illustration-motion";
import { cn } from "@/lib/utils";

export type IllustrationKind =
  | "assistant"
  | "analyzer"
  | "wardrobe"
  | "color"
  | "grooming"
  | "habits"
  | "profile"
  | "trends"
  | "shopping";

const KIND_BY_TITLE: Record<string, IllustrationKind> = {
  "AI Personal Assistant": "assistant",
  "AI Outfit Analyzer": "analyzer",
  "Digital Wardrobe": "wardrobe",
  "Color Analysis": "color",
  "Grooming Studio": "grooming",
  "Daily Practice": "habits",
  "Personal Style Profile": "profile",
  "Trend Discovery": "trends",
  "Smart Shopping": "shopping",
};

const IMAGE_BY_KIND: Partial<Record<IllustrationKind, string>> = {
  analyzer: "/images/preview-outfit-ui.jpg",
  wardrobe: "/images/preview-wardrobe-ui.jpg",
  color: "/images/lifestyle-mood.jpg",
  grooming: "/images/auth-login-visual.jpg",
  habits: "/images/lifestyle-mood.jpg",
  profile: "/images/auth-signup-visual.jpg",
  trends: "/images/hero-editorial.jpg",
  shopping: "/images/lifestyle-mood.jpg",
};

export function illustrationKindForTitle(title: string): IllustrationKind {
  return KIND_BY_TITLE[title] ?? "assistant";
}

function Frame({
  children,
  className,
  image,
  imageAlt = "",
  overlay = "light",
}: {
  children: React.ReactNode;
  className?: string;
  image?: string;
  imageAlt?: string;
  overlay?: "light" | "mist" | "ink";
}) {
  return (
    <div
      className={cn(
        "relative isolate min-h-[19rem] overflow-hidden rounded-[1.5rem] border border-border/70 shadow-[0_22px_50px_-28px_rgba(15,23,42,0.4)]",
        className,
      )}
    >
      {image ? (
        <Image
          src={image}
          alt={imageAlt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 480px"
        />
      ) : (
        <div className="absolute inset-0 bg-[linear-gradient(165deg,oklch(0.97_0.012_170),oklch(0.95_0.01_95)_55%,oklch(0.98_0.006_95))]" />
      )}
      {image ? (
        <div
          className={cn(
            "absolute inset-0",
            overlay === "light" &&
              "bg-gradient-to-t from-background via-background/88 to-background/55",
            overlay === "mist" &&
              "bg-gradient-to-br from-background/92 via-mist/80 to-background/70",
            overlay === "ink" &&
              "bg-gradient-to-t from-ink via-ink/85 to-ink/45",
          )}
          aria-hidden
        />
      ) : null}
      <div className="relative z-10 flex h-full min-h-[19rem] flex-col p-4 text-ink sm:p-5">
        {children}
      </div>
    </div>
  );
}

function AssistantArt() {
  return (
    <div className="flex flex-1 flex-col justify-end gap-2.5 text-ink">
      <div className="mb-auto flex items-center justify-between rounded-xl border border-border/60 bg-background/90 px-3 py-2 text-ink backdrop-blur-sm">
        <div>
          <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
            Home · Assistant
          </p>
          <p className="text-sm font-medium text-ink">New chat</p>
        </div>
        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent uppercase">
          Live
        </span>
      </div>
      <div
        className="max-w-[88%] self-start rounded-2xl rounded-bl-md border border-border/50 bg-background/95 px-3.5 py-2.5 text-sm text-ink shadow-sm animate-chat-bubble"
        style={{ animationDelay: "0.08s" }}
      >
        Client dinner tonight — rain later. What from my closet?
      </div>
      <div
        className="max-w-[92%] space-y-2 self-end rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-sm text-primary-foreground shadow-md animate-chat-bubble"
        style={{ animationDelay: "0.4s" }}
      >
        <p className="text-primary-foreground">
          Navy blazer + charcoal pant. Camel sneakers if you walk.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px] text-primary-foreground">
            From wardrobe
          </span>
          <span className="rounded-full bg-primary-foreground/15 px-2 py-0.5 text-[11px] text-primary-foreground">
            Open try-on
          </span>
        </div>
      </div>
      <div
        className="flex w-fit items-center gap-1.5 rounded-2xl border border-border/50 bg-mist/95 px-3 py-2 text-ink animate-chat-bubble"
        style={{ animationDelay: "0.75s" }}
      >
        <span className="size-1.5 rounded-full bg-accent animate-chat-typing" />
        <span
          className="size-1.5 rounded-full bg-accent animate-chat-typing"
          style={{ animationDelay: "0.15s" }}
        />
        <span
          className="size-1.5 rounded-full bg-accent animate-chat-typing"
          style={{ animationDelay: "0.3s" }}
        />
      </div>
      <div className="mt-1 flex items-center gap-2 rounded-2xl border border-border/70 bg-background/95 px-3 py-2.5 text-xs text-muted-foreground shadow-sm backdrop-blur">
        <span className="size-7 rounded-lg bg-mist ring-1 ring-border" />
        Message Dailoom…
        <span className="ml-auto size-7 rounded-full bg-primary" />
      </div>
    </div>
  );
}

function AnalyzerArt() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
          Outfit report
        </p>
        <p className="text-xs text-muted-foreground">Just now</p>
      </div>
      <div className="grid flex-1 grid-cols-[1.1fr_0.9fr] gap-3">
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-ink/10 shadow-inner">
          <div className="absolute inset-x-8 top-8 h-7 rounded-full bg-background/40" />
          <div className="absolute inset-x-10 top-20 bottom-10 rounded-t-[2.5rem] bg-background/35" />
          <div className="absolute inset-x-0 h-0.5 bg-accent animate-outfit-scan shadow-[0_0_16px_oklch(0.55_0.06_185)]" />
          <div className="absolute bottom-3 left-3 rounded-md bg-background/90 px-2 py-1 text-[10px] font-medium text-ink">
            Scan live
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2">
          {[
            { label: "Color", score: 86 },
            { label: "Fit", score: 78 },
            { label: "Balance", score: 82 },
          ].map((row, i) => (
            <div
              key={row.label}
              className="rounded-xl border border-border/60 bg-background/95 p-2.5 shadow-sm animate-float-soft"
              style={{ animationDelay: `${i * 0.2}s` }}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium text-ink">{row.score}</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${row.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="rounded-xl border border-border/50 bg-background/90 px-3 py-2 text-xs text-muted-foreground">
        Next step: swap black shoes for warmer leather.
      </p>
    </div>
  );
}

function WardrobeArt() {
  const pieces = [
    { name: "Navy blazer", tone: "bg-ink/80" },
    { name: "White tee", tone: "bg-background" },
    { name: "Grey pant", tone: "bg-stone" },
    { name: "Camel sneaker", tone: "bg-[oklch(0.72_0.06_75)]" },
  ];
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
          Digital wardrobe
        </p>
        <p className="text-xs text-muted-foreground">12 pieces</p>
      </div>
      <div className="grid flex-1 grid-cols-2 gap-2.5">
        {pieces.map((piece, i) => (
          <div
            key={piece.name}
            className="overflow-hidden rounded-xl border border-border/60 bg-background/90 shadow-sm animate-float-soft"
            style={{ animationDelay: `${i * 0.18}s` }}
          >
            <div className={cn("h-16", piece.tone)} />
            <div className="px-2.5 py-2">
              <p className="text-xs font-medium text-ink">{piece.name}</p>
              <p className="text-[10px] text-muted-foreground">In closet</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-border/50 bg-background/90 px-3 py-2 text-xs text-muted-foreground">
        <span className="rounded-md bg-accent/15 px-2 py-0.5 text-accent">
          Try-on
        </span>
        Combination ready for Thursday
      </div>
    </div>
  );
}

function ColorArt() {
  const swatches = [
    "oklch(0.42 0.07 250)",
    "oklch(0.55 0.06 185)",
    "oklch(0.68 0.07 85)",
    "oklch(0.5 0.09 30)",
    "oklch(0.32 0.03 230)",
    "oklch(0.78 0.04 95)",
  ];
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
          Color analysis
        </p>
        <span className="rounded-full bg-background/90 px-2 py-0.5 text-[10px] font-medium text-ink ring-1 ring-border">
          Cool undertone
        </span>
      </div>
      <div className="flex flex-1 items-center gap-4">
        <div className="relative size-28 shrink-0 overflow-hidden rounded-full border-4 border-background shadow-lg ring-1 ring-border">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_30%,oklch(0.9_0.02_95),oklch(0.75_0.04_50))]" />
          <div className="absolute inset-x-7 top-8 h-5 rounded-full bg-ink/10" />
          <div className="absolute inset-x-8 top-16 h-10 rounded-t-full bg-ink/15" />
        </div>
        <div className="min-w-0 flex-1 space-y-3">
          <p className="font-display text-xl text-ink">Wearable palette</p>
          <div className="flex flex-wrap gap-2">
            {swatches.map((color, i) => (
              <span
                key={color}
                className="size-8 rounded-full border-2 border-background shadow-md animate-palette-pulse"
                style={{ background: color, animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Correct anytime — palette feeds outfit + shopping advice.
          </p>
        </div>
      </div>
    </div>
  );
}

function GroomingArt() {
  return (
    <div className="flex flex-1 flex-col gap-3">
      <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
        Grooming studio
      </p>
      <div className="grid flex-1 grid-cols-[0.9fr_1.1fr] gap-3">
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-background/40 shadow-inner">
          <div className="absolute inset-x-6 top-10 h-8 rounded-full bg-background/50" />
          <div className="absolute inset-x-8 top-[5.5rem] h-20 rounded-t-[2rem] bg-ink/20" />
          <div className="absolute inset-x-10 bottom-8 h-8 rounded-full bg-accent/35" />
          <div className="absolute bottom-3 left-3 rounded-md bg-background/95 px-2 py-1 text-[10px] text-ink">
            Simulation
          </div>
        </div>
        <div className="flex flex-col justify-center gap-2">
          {["Taper fade", "Natural beard line", "Leave-in care"].map(
            (item, i) => (
              <div
                key={item}
                className="rounded-xl border border-border/60 bg-background/95 px-3 py-2.5 shadow-sm animate-float-soft"
                style={{ animationDelay: `${i * 0.2}s` }}
              >
                <p className="text-xs font-medium text-ink">{item}</p>
                <p className="text-[10px] text-muted-foreground">
                  Barber-ready card
                </p>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

function HabitsArt() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
        Daily practice
      </p>
      <div className="rounded-2xl border border-border/60 bg-background/95 p-4 shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">Today’s focus</p>
            <p className="mt-1 font-display text-xl text-ink">
              Wear a planned look
            </p>
          </div>
          <span className="rounded-full bg-accent/15 px-2.5 py-1 text-[10px] font-medium text-accent">
            +20 pts
          </span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-mist">
          <div className="h-full w-[68%] rounded-full bg-accent animate-palette-pulse" />
        </div>
        <div className="mt-4 flex justify-between">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, i) => (
            <div key={`${day}-${i}`} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "size-2.5 rounded-full",
                  i < 5 ? "bg-accent" : "bg-border",
                )}
              />
              <span className="text-[10px] text-muted-foreground">{day}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Credits real wardrobe, color, and grooming actions — not busywork.
      </p>
    </div>
  );
}

function ProfileArt() {
  const tags = ["Minimal", "Cool", "Mid budget", "Humid climate"];
  return (
    <div className="flex flex-1 flex-col justify-center gap-4">
      <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
        Style DNA
      </p>
      <div className="rounded-2xl border border-border/60 bg-background/95 p-5 shadow-md">
        <p className="font-display text-2xl text-ink">Your style profile</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Shared across chat, analyzer, wardrobe, and shopping.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-border bg-mist px-3 py-1 text-xs text-ink"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-center">
          {["Prefs", "Palette", "Goals"].map((label) => (
            <div
              key={label}
              className="rounded-xl bg-mist/80 px-2 py-3 text-[11px] font-medium text-ink"
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TrendsArt() {
  const cards = [
    { title: "Soft tailoring", source: "Pinterest" },
    { title: "Utility layers", source: "YouTube" },
    { title: "Quiet luxury", source: "Pinterest" },
  ];
  return (
    <div className="flex flex-1 flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
          Trend discovery
        </p>
        <p className="text-xs text-muted-foreground">Live sources</p>
      </div>
      <div className="grid flex-1 gap-2.5">
        {cards.map((card, i) => (
          <div
            key={card.title}
            className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/95 p-2.5 shadow-sm animate-float-soft"
            style={{ animationDelay: `${i * 0.2}s` }}
          >
            <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-mist via-stone to-accent/25" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink">{card.title}</p>
              <p className="text-[11px] text-muted-foreground">
                Sourced · {card.source}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ShoppingArt() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-3">
      <p className="text-[10px] tracking-[0.14em] text-accent uppercase">
        Smart shopping
      </p>
      <div className="overflow-hidden rounded-2xl border border-border/60 bg-background/95 shadow-md animate-float-soft">
        <div className="relative h-28 bg-gradient-to-br from-stone via-mist to-[oklch(0.75_0.05_75)]">
          <div className="absolute bottom-3 left-3 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-medium text-ink ring-1 ring-border">
            Affiliate labeled
          </div>
        </div>
        <div className="space-y-2 p-4">
          <p className="font-medium text-ink">Camel leather sneakers</p>
          <p className="text-xs text-muted-foreground">
            Matches your cool palette · mid budget
          </p>
          <div className="flex items-center justify-between pt-1">
            <span className="text-sm font-medium text-ink">$118</span>
            <span className="rounded-full bg-primary px-3 py-1.5 text-[11px] text-primary-foreground">
              View on Amazon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

const ART: Record<IllustrationKind, () => React.ReactNode> = {
  assistant: AssistantArt,
  analyzer: AnalyzerArt,
  wardrobe: WardrobeArt,
  color: ColorArt,
  grooming: GroomingArt,
  habits: HabitsArt,
  profile: ProfileArt,
  trends: TrendsArt,
  shopping: ShoppingArt,
};

export function FeatureIllustration({
  kind,
  title,
  image,
  className,
  motionDelayMs = 0,
}: {
  kind?: IllustrationKind;
  title?: string;
  image?: string;
  className?: string;
  motionDelayMs?: number;
}) {
  const resolved = kind ?? (title ? illustrationKindForTitle(title) : "assistant");
  const Art = ART[resolved];
  // Chat illustrations stay clean — no photo backdrop.
  const photo =
    resolved === "assistant" ? undefined : (image ?? IMAGE_BY_KIND[resolved]);
  return (
    <IllustrationMotion delayMs={motionDelayMs}>
      <Frame
        className={className}
        image={photo}
        imageAlt={title ? `${title} atmosphere` : "Feature atmosphere"}
        overlay="light"
      >
        <Art />
      </Frame>
    </IllustrationMotion>
  );
}

/** Larger hero-facing chat composition for the landing page. */
export function HeroChatIllustration({ className }: { className?: string }) {
  return (
    <IllustrationMotion className={cn("relative mx-auto w-full max-w-md", className)}>
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-accent/10 blur-xl" />
      <Frame className="min-h-[24rem] border-border/80 shadow-[0_28px_60px_-24px_rgba(15,23,42,0.55)] sm:min-h-[26rem]">
        <AssistantArt />
      </Frame>
    </IllustrationMotion>
  );
}
