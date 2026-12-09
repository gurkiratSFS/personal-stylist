import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";

import { AssistantWorkspace } from "@/components/assistant/assistant-workspace";
import { ChatViewport } from "@/components/assistant/chat-viewport";
import { DailyPulseCard } from "@/components/habits/daily-pulse-card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/session";
import { loadFreshWorkspace } from "@/lib/assistant/service";
import { COLOR_UNDERTONES } from "@/lib/color/options";
import { isChatConfigured } from "@/lib/env";
import {
  buildDailyPulse,
  ensureStarterChallengeEnrollment,
} from "@/lib/habits/service";
import { HOME_DONT_MISS } from "@/lib/home/checklist";
import { getHomeInsights } from "@/lib/home/insights";
import {
  buildLadderChecklist,
  getNextLadderStep,
  hasHomeFoundation,
} from "@/lib/home/ladder";
import { HOME_UPCOMING_SHORTCUTS } from "@/lib/home/shortcuts";
import { OUTFIT_CATEGORIES } from "@/lib/outfits/options";
import { getProfileForUser } from "@/lib/profile/service";
import {
  getStyleProfileForUser,
  isOnboardingEssentialsComplete,
} from "@/lib/style-profile/service";
import {
  labelFor,
  BUDGET_BANDS,
  PREFERRED_STYLES,
} from "@/lib/style-profile/options";
import { listRecommendationsForUser } from "@/lib/shopping/service";
import { formatMoney } from "@/lib/shopping/currency";
import { listFreshTrendsForHome } from "@/lib/trends/service";
import { WARDROBE_CATEGORIES } from "@/lib/wardrobe/options";
import { cn } from "@/lib/utils";

export const metadata = { title: "Home" };
export const instant = false;

const comingPreview = HOME_UPCOMING_SHORTCUTS;

function formatPlanDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default async function HomePage() {
  await connection();
  const user = await requireUser();
  try {
    await ensureStarterChallengeEnrollment(user.id);
  } catch {
    // Pulse path also retries; never block Home on enroll failure.
  }
  const [profile, style, insights, freshTrends, shoppingRecs, workspace] =
    await Promise.all([
      getProfileForUser(user.id),
      getStyleProfileForUser(user.id),
      getHomeInsights(user.id),
      listFreshTrendsForHome(4),
      listRecommendationsForUser(user.id, 4),
      loadFreshWorkspace(user.id),
    ]);
  const pulse = await buildDailyPulse({
    userId: user.id,
    plannedThisWeek: insights.counts.plannedThisWeek,
    latestImprovement: insights.latestInsight?.improvement ?? null,
    latestLookImage: insights.latestInsight?.signedUrl ?? null,
    hasColorProfile: Boolean(insights.color),
  });
  const name =
    profile?.display_name?.trim() || user.email?.split("@")[0] || "there";
  const essentialsComplete = isOnboardingEssentialsComplete(style);
  const stylesPreview = (style?.preferred_styles ?? [])
    .slice(0, 3)
    .map((value) => labelFor(PREFERRED_STYLES, value))
    .join(" · ");
  const ladderInput = {
    essentialsComplete,
    analyses: insights.counts.analyses,
    wardrobeItems: insights.counts.wardrobeItems,
    hasColor: Boolean(insights.color),
    combinations: insights.counts.combinations,
    plannedLooks: insights.counts.plannedThisWeek,
    groomingSessions: insights.counts.groomingSessions,
    habitsActivity: insights.counts.habitsActivity,
    overdueReminders: insights.counts.overdueReminders,
  };
  const cta = getNextLadderStep(ladderInput);
  const checklist = buildLadderChecklist(ladderInput);
  const checklistDone = checklist.filter((item) => item.done).length;
  const showChecklist = checklistDone < checklist.length;
  const showExpandedHome = hasHomeFoundation({
    analyses: insights.counts.analyses,
    wardrobeItems: insights.counts.wardrobeItems,
  });
  const undertoneLabel = insights.color
    ? labelFor(COLOR_UNDERTONES, insights.color.undertone)
    : null;

  return (
    <>
      <ChatViewport size="home">
        <AssistantWorkspace
          basePath="/home"
          chatReady={isChatConfigured()}
          showSidebar={false}
          conversations={workspace.conversations}
          conversation={workspace.conversation}
          messages={workspace.messages}
          feedback={workspace.feedback}
        />
      </ChatViewport>

      <div className="mx-auto max-w-6xl space-y-10">
      {!essentialsComplete ? (
        <section className="flex flex-col gap-4 rounded-[1.4rem] border border-accent/30 bg-mist px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1">
            <p className="font-display text-xl">Finish your style essentials</p>
            <p className="text-sm text-muted-foreground">
              Categories, styles, budget, and lifestyle unlock a Style DNA that
              later modules can actually use.
            </p>
          </div>
          <Link href="/onboarding" className={cn(buttonVariants(), "shrink-0")}>
            Resume onboarding
          </Link>
        </section>
      ) : null}

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs tracking-[0.2em] text-accent uppercase">
              Today
            </p>
            <h1 className="font-display text-4xl tracking-tight sm:text-5xl">
              Hello, {name}.
            </h1>
            <p className="text-muted-foreground">
              {stylesPreview
                ? `Your style: ${stylesPreview}.`
                : insights.latestInsight
                  ? "Here’s your next useful styling step."
                  : "Your next useful step — looks, closet, colors, and plans in one place."}
            </p>
          </div>
          <Link href={cta.href} className={cn(buttonVariants({ size: "lg" }), "h-11")}>
            {cta.label}
          </Link>
        </div>

        <DailyPulseCard
          pulse={pulse}
          streak={pulse.streak}
          overdueReminders={pulse.overdueReminders}
        />

        {showExpandedHome ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Analyses",
                value: String(insights.counts.analyses),
                href: "/analyze/history",
              },
              {
                label: "Avg look score",
                value:
                  insights.averageScore != null
                    ? `${insights.averageScore}/10`
                    : "—",
                href: "/analyze",
              },
              {
                label: "Wardrobe pieces",
                value: String(insights.counts.wardrobeItems),
                href: "/wardrobe",
              },
              {
                label: "Saved looks",
                value: String(insights.counts.savedLooks),
                href: "/analyze/saved",
              },
            ].map((stat) => (
              <Link
                key={stat.label}
                href={stat.href}
                className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
              >
                <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
                  {stat.label}
                </p>
                <p className="mt-2 font-display text-3xl tracking-tight">
                  {stat.value}
                </p>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {showChecklist ? (
        <section className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-accent uppercase">
                First week
              </p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">
                {checklistDone} of {checklist.length} complete
              </h2>
            </div>
            <p className="text-sm text-muted-foreground">
              A short path so nothing useful stays buried.
            </p>
          </div>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {checklist.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors",
                    item.done
                      ? "border-border/60 bg-mist/40 text-muted-foreground"
                      : "border-border bg-background hover:border-accent/40",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                        item.done
                          ? "border-accent/50 bg-accent/15 text-accent"
                          : "border-border text-muted-foreground",
                      )}
                      aria-hidden
                    >
                      {item.done ? "✓" : ""}
                    </span>
                    <span className="truncate font-medium">
                      {item.label}
                      {item.optional ? (
                        <span className="ml-1 font-normal text-muted-foreground">
                          (optional)
                        </span>
                      ) : null}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {item.done ? "Done" : "Open"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {(insights.counts.attentionUploads > 0 ||
        insights.counts.wardrobeDrafts > 0 ||
        insights.counts.overdueReminders > 0) && (
        <section className="rounded-[1.4rem] border border-accent/25 bg-mist px-5 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs tracking-[0.18em] text-accent uppercase">
                Needs attention
              </p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">
                Finish unfinished work
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {insights.counts.attentionUploads > 0 ? (
                <Link
                  href="/analyze/uploads"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  {insights.counts.attentionUploads} outfit
                  {insights.counts.attentionUploads === 1 ? "" : "s"}
                </Link>
              ) : null}
              {insights.counts.wardrobeDrafts > 0 ? (
                <Link
                  href="/wardrobe/uploads"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  {insights.counts.wardrobeDrafts} wardrobe draft
                  {insights.counts.wardrobeDrafts === 1 ? "" : "s"}
                </Link>
              ) : null}
              {insights.counts.overdueReminders > 0 ? (
                <Link
                  href="/habits"
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  {insights.counts.overdueReminders} reminder
                  {insights.counts.overdueReminders === 1 ? "" : "s"}
                </Link>
              ) : null}
            </div>
          </div>
          {insights.attentionUploads.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {insights.attentionUploads.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <Link
                    href="/analyze/uploads"
                    className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/70 px-3 py-2.5 text-sm hover:bg-background"
                  >
                    <span className="truncate font-medium">{item.title}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {item.reason}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      )}

      {showExpandedHome ? (
        <>
          <section className="space-y-4">
            <div>
              <p className="text-xs tracking-[0.18em] text-accent uppercase">
                Don&apos;t miss
              </p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">
                Features people skip
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {HOME_DONT_MISS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-[1.2rem] border border-border bg-card px-4 py-4 transition-colors hover:border-accent/40"
                >
                  <p className="font-display text-lg tracking-tight">
                    {item.title}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {insights.color ? (
                <Link
                  href="/wardrobe/combinations"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Use your palette in wardrobe
                </Link>
              ) : null}
              {insights.counts.groomingSessions > 0 ? (
                <Link
                  href="/grooming"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Open grooming plan
                </Link>
              ) : (
                <Link
                  href="/grooming?new=1"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Start grooming
                </Link>
              )}
              {insights.counts.analyses >= 2 ? (
                <Link
                  href="/analyze/compare"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                  )}
                >
                  Compare two looks
                </Link>
              ) : null}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5 rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs tracking-[0.18em] text-accent uppercase">
                    Look insights
                  </p>
                  <h2 className="mt-1 font-display text-3xl tracking-tight">
                    Recent analyses
                  </h2>
                </div>
                <Link
                  href="/analyze/history"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  View all
                </Link>
              </div>

              {insights.latestInsight ? (
                <div className="grid gap-4 rounded-[1.2rem] border border-border bg-mist/50 p-4 sm:grid-cols-[0.75fr_1.25fr]">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-mist sm:aspect-auto sm:min-h-44">
                    {insights.latestInsight.signedUrl ? (
                      <Image
                        src={insights.latestInsight.signedUrl}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="space-y-3">
                    <p className="font-display text-2xl tracking-tight">
                      {insights.latestInsight.score}/10
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {insights.latestInsight.summary}
                    </p>
                    {insights.latestInsight.strength ? (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Strength: </span>
                        {insights.latestInsight.strength}
                      </p>
                    ) : null}
                    {insights.latestInsight.improvement ? (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Try next: </span>
                        {insights.latestInsight.improvement}
                      </p>
                    ) : null}
                    <Link
                      href={`/analyze/${insights.latestInsight.id}`}
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "w-fit",
                      )}
                    >
                      Open report
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="rounded-[1.2rem] border border-dashed border-border px-5 py-8">
                  <p className="font-display text-xl">No look insights yet</p>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    Upload an outfit photo for a validated score, strengths, and
                    concrete improvements — never invented sample results.
                  </p>
                  <Link
                    href="/analyze?new=1"
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "mt-4 inline-flex",
                    )}
                  >
                    Analyze an outfit
                  </Link>
                </div>
              )}

              {insights.recentLooks.length > 1 ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {insights.recentLooks.slice(1).map((look) => (
                    <Link
                      key={look.id}
                      href={`/analyze/${look.id}`}
                      className="overflow-hidden rounded-[1.1rem] border border-border transition-colors hover:border-accent/40"
                    >
                      <div className="relative h-28 bg-mist">
                        {look.signedUrl ? (
                          <Image
                            src={look.signedUrl}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="space-y-1 p-3">
                        <p className="truncate text-sm font-medium">
                          {look.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {look.score}/10
                          {look.topCategory
                            ? ` · ${labelFor(OUTFIT_CATEGORIES, look.topCategory)}`
                            : ""}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="space-y-6">
              <div className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
                <p className="text-xs tracking-[0.18em] text-accent uppercase">
                  Closet signals
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-tight">
                  Wardrobe snapshot
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-mist px-3 py-3">
                    <dt className="text-muted-foreground">Pieces</dt>
                    <dd className="mt-1 font-display text-2xl">
                      {insights.counts.wardrobeItems}
                    </dd>
                  </div>
                  <div className="rounded-xl bg-mist px-3 py-3">
                    <dt className="text-muted-foreground">Combinations</dt>
                    <dd className="mt-1 font-display text-2xl">
                      {insights.counts.combinations}
                    </dd>
                  </div>
                </dl>
                {insights.topCategories.length > 0 ? (
                  <ul className="mt-4 space-y-2">
                    {insights.topCategories.map((row) => (
                      <li
                        key={row.category}
                        className="flex items-center justify-between text-sm"
                      >
                        <span>
                          {labelFor(WARDROBE_CATEGORIES, row.category)}
                        </span>
                        <span className="text-muted-foreground">{row.count}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Add pieces to see category mix and plan outfits from what you
                    own.
                  </p>
                )}
                <Link
                  href="/wardrobe"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "mt-5 w-fit",
                  )}
                >
                  Open wardrobe
                </Link>
              </div>

              <div className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
                <p className="text-xs tracking-[0.18em] text-accent uppercase">
                  Color
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-tight">
                  Palette peek
                </h2>
                {insights.color ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm">
                      Undertone{" "}
                      <span className="font-medium">{undertoneLabel}</span>
                      {insights.color.confidence
                        ? ` · ${insights.color.confidence} confidence`
                        : ""}
                    </p>
                    {insights.color.summary ? (
                      <p className="text-sm text-muted-foreground">
                        {insights.color.summary}
                      </p>
                    ) : null}
                    {insights.color.palette.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {insights.color.palette.map((swatch) => (
                          <div
                            key={`${swatch.hex}-${swatch.name}`}
                            className="flex items-center gap-2 rounded-full border border-border px-2 py-1"
                          >
                            <span
                              className="size-4 rounded-full border border-border"
                              style={{ backgroundColor: swatch.hex }}
                              aria-hidden
                            />
                            <span className="text-xs">{swatch.name}</span>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    <Link
                      href="/color/results"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "w-fit",
                      )}
                    >
                      Open color results
                    </Link>
                  </div>
                ) : (
                  <div className="mt-4 space-y-3">
                    <p className="text-sm text-muted-foreground">
                      No color profile yet. A face photo unlocks undertone and a
                      clothing palette you can correct.
                    </p>
                    <Link
                      href="/color?new=1"
                      className={cn(buttonVariants({ size: "sm" }), "w-fit")}
                    >
                      Find my colors
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-[1.5rem] border border-border bg-card p-5 sm:p-6">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs tracking-[0.18em] text-accent uppercase">
                    This week
                  </p>
                  <h2 className="mt-1 font-display text-2xl tracking-tight">
                    Planned looks
                  </h2>
                </div>
                <Link
                  href="/wardrobe/calendar"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  Calendar
                </Link>
              </div>
              {insights.plannedLooks.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {insights.plannedLooks.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm"
                    >
                      <span className="truncate font-medium">{entry.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatPlanDate(entry.date)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">
                  Nothing planned yet. Build a combination, then assign it on the
                  wardrobe calendar.
                </p>
              )}
            </div>

            <div className="relative overflow-hidden rounded-[1.5rem] border border-border bg-card">
              <div className="grid h-full md:grid-cols-[0.85fr_1.15fr]">
                <div className="relative min-h-40 md:min-h-full">
                  <Image
                    src="/images/lifestyle-mood.jpg"
                    alt=""
                    fill
                    className="object-cover"
                    aria-hidden
                  />
                </div>
                <div className="flex flex-col justify-center space-y-3 p-5 sm:p-6">
                  <p className="text-xs tracking-[0.18em] text-accent uppercase">
                    Style DNA
                  </p>
                  <h2 className="font-display text-2xl tracking-tight">
                    {essentialsComplete
                      ? "Your style context"
                      : "Set your context"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {essentialsComplete
                      ? [
                          stylesPreview || null,
                          style?.budget_band
                            ? labelFor(BUDGET_BANDS, style.budget_band)
                            : null,
                          profile?.country && profile?.currency
                            ? `${profile.country} · ${profile.currency}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ") ||
                        "Essentials are in. Sharpen DNA anytime for better guidance."
                      : "Add categories, styles, budget, and lifestyle so reports speak your context."}
                  </p>
                  <Link
                    href={
                      essentialsComplete ? "/profile#style-dna" : "/onboarding"
                    }
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "w-fit",
                    )}
                  >
                    {essentialsComplete ? "Edit Style DNA" : "Start style setup"}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {freshTrends.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs tracking-[0.18em] text-accent uppercase">
                    Discover
                  </p>
                  <h2 className="mt-1 font-display text-2xl tracking-tight">
                    Fresh this week
                  </h2>
                </div>
                <Link
                  href="/discover"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  Open Discover
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {freshTrends.map((trend) => (
                  <Link
                    key={trend.id}
                    href={`/discover/${trend.id}`}
                    className="overflow-hidden rounded-[1.1rem] border border-border bg-card transition-colors hover:border-accent/40"
                  >
                    <div className="relative aspect-[4/5] bg-mist">
                      {trend.image ? (
                        <Image
                          src={trend.image}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="space-y-1 p-3">
                      <p className="truncate text-sm font-medium">
                        {trend.title}
                      </p>
                      <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
                        {trend.freshness} · {trend.provider}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {shoppingRecs.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs tracking-[0.18em] text-accent uppercase">
                    Shopping
                  </p>
                  <h2 className="mt-1 font-display text-2xl tracking-tight">
                    Recommended for you
                  </h2>
                </div>
                <Link
                  href="/shopping"
                  className="text-sm text-muted-foreground underline-offset-4 hover:underline"
                >
                  Open Shopping
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {shoppingRecs.map((rec) => {
                  const product = rec.product;
                  if (!product) return null;
                  const offer = product.offers?.[0];
                  return (
                    <Link
                      key={rec.id}
                      href={`/shopping/${product.id}`}
                      className="overflow-hidden rounded-[1.1rem] border border-border bg-card transition-colors hover:border-accent/40"
                    >
                      <div className="relative aspect-square bg-mist">
                        {product.image_url ? (
                          <Image
                            src={product.image_url}
                            alt=""
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="space-y-1 p-3">
                        <p className="truncate text-sm font-medium">
                          {product.title}
                        </p>
                        <p className="text-[10px] tracking-wide text-muted-foreground uppercase">
                          {formatMoney(offer?.price, offer?.currency) ??
                            "View offer"}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}

          {comingPreview.length > 0 ? (
            <section className="space-y-4">
              <div>
                <p className="text-xs tracking-[0.18em] text-accent uppercase">
                  Coming next
                </p>
                <h2 className="mt-1 font-display text-2xl tracking-tight">
                  Later phases stay honest
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {comingPreview.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between rounded-[1.1rem] border border-border bg-card px-4 py-3 text-sm transition-colors hover:border-accent/40"
                  >
                    <span>{item.title}</span>
                    <span className="text-[10px] tracking-wide text-muted-foreground uppercase">
                      Phase {item.phase}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

        </>
      ) : null}
      </div>
    </>
  );
}
