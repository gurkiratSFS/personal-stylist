# Habits Daily Pulse — Design Spec

Date: 2026-12-08  
Status: Approved — implementation in progress / shipped  
Related: Phase 7 Habits (`docs/phases/07-habits.md`)

## Problem

Phase 7 shipped a complete Habits studio (challenges, reminders, goals, streaks, points, leaderboard, SMTP cron). Users experience it as:

1. **Overwhelming** — five equal tabs and a heavy gamification surface.
2. **Disconnected** — Analyze, Wardrobe, Color, and Grooming never complete or suggest practices.
3. **Invisible on marketing** — landing does not show opt-in progress/social proof.

## Goals

- **Product:** Personalized, actionable, adaptive practice tied to real module activity.
- **Engagement:** Daily return via one clear Home action — not a generic badge farm.
- **UI/UX:** Visually richer pulse; motivating without clutter.
- **Connected:** Soft CTAs + hybrid auto-credit across the live app.

## Non-goals

- Push notifications
- Assistant tools (Phase 10)
- Silent auto-complete of every analysis without an active matching challenge
- Public leaderboard of users who did not opt in
- Invented / fake activity for marketing

## Decisions (locked)

| Topic | Choice |
| --- | --- |
| Product shape | Home-first **Daily Pulse**; Habits hub thins out |
| Landing | **Opt-in showcase** (avatars/names/levels/points + insights) |
| Cross-module | **Hybrid**: soft CTAs + auto-credit for matching active challenges |

## Product model

Habits is the **practice layer** over existing modules, not a fifth parallel studio.

```text
Home Daily Pulse  →  one primary practice today
       ↓
Module actions    →  soft CTA + optional auto-credit
       ↓
Habits Today      →  detail / complete / reminder
Habits Progress   →  streak, points, achievements, opt-in board
```

### Home Daily Pulse

Primary engagement surface on `/home`:

- One **primary practice card**: title, one-line insight, optional image (latest outfit analysis thumb, vault face, or module mood image), single CTA.
- Compact **rhythm chips**: streak, due reminder count (if any).
- Soft celebration banner when a credit just landed (“Palette practice logged”).

**Pulse ranking** (first match wins, then fall through):

1. Overdue reminder → CTA open `/habits` or complete context
2. Active enrolled challenge for today’s period → complete or deep-link to satisfying module
3. Calendar gap this week → “Plan a look”
4. Unfinished grooming routine step → open routines with check-off
5. Latest analysis improvement → “Practice this fix” / enroll style challenge
6. Color profile exists but no color challenge this week → suggest color practice
7. Fallback → enroll suggested catalog challenge or open Challenges sheet

### Habits IA (collapsed)

Replace five equal tabs with:

| Route | Role |
| --- | --- |
| `/habits` | **Today** — pulse detail, active challenge, due reminders, one suggested next |
| `/habits/progress` | Streak, points, level, achievements, opt-in leaderboard, recent points |
| `/habits/challenges` | Lightweight catalog / enroll (reachable from Today, not primary nav equal) |
| `/habits/reminders` | Reminder manage (from Today “Manage reminders”) |
| `/habits/goals` | Optional; demote to Progress subsection or keep as secondary link |

Subnav: **Today · Progress** (primary). Secondary links for Challenges / Reminders inside Today.

Default challenge UX: **auto-suggest one** from signals; catalog browse is secondary.

## Cross-module connection

### Soft CTAs

After successful actions, show a compact prompt (dismissible):

| Trigger | Prompt examples |
| --- | --- |
| Outfit analysis ready | “Make today’s practice: try one improvement” |
| New wardrobe combination | “Log this as wardrobe practice” / enroll combo challenge |
| Calendar day assigned | “Nice plan — keep the rhythm” |
| Color analysis / explore | “Practice your palette this week” |
| Grooming plan / routines | “Check off a care step” / set reminder |

Actions reuse existing enroll / create-reminder / complete schemas.

### Auto-credit (only if matching active challenge)

| Event | Credits |
| --- | --- |
| Grooming routine step checked | `completeRoutineItem` + progress toward grooming challenges |
| Calendar look planned | Style / wardrobe weekly challenges when enrolled |
| New combination created | `weekly-try-combo` / similar when enrolled |
| Color analysis saved or explore used | Color challenges when enrolled |
| Outfit analysis completed | Style daily/weekly when enrolled and category matches |

Implementation: shared helper `creditMatchingChallenges(userId, event)` called from existing services/actions. Uses `recordActivityAndAwards` / `completeChallenge` — no second scoring system.

Honor-system **Complete** remains for challenges that cannot be verified.

## Personalization / adaptive

- Pulse picker uses Home insights + habit signals + latest analysis / color / calendar / grooming unfinished counts.
- Weekly AI challenge (`habits_weekly_challenge`) prompt enriched with: preferred styles, latest improvement line, undertone/palette summary, calendar gap flag, unfinished routine count.
- Empty states deep-link into the module that unlocks practice (“Build a combination to finish this challenge”).

## Engagement tone

- Lead with **practice / rhythm / today’s focus**, not badges-first.
- Points, levels, board stay real but live on **Progress** and landing secondary strip.
- Celebrations are short and contextual to the module action.

## UI surfaces

### App

- Home: rich Pulse card (photo + insight + CTA).
- Habits Today: same visual language; list only what’s due.
- Progress: clean stats + board; not the landing page of the module.
- Grooming routines: wire check-off to existing `completeRoutineItemAction`.

### Landing / marketing

New section after core features:

1. **Insight strip** — “Practice tied to real wardrobe, color, and grooming actions.”
2. **Opt-in leaderboard** — top N via `habits_leaderboard` (or public-safe RPC); show display name, level, points, avatar/initials if available; never show non-opt-in users.
3. **Fallback** when empty — curated static examples clearly labeled as examples (not fake live users presented as real).
4. CTA → signup / login.

Features page: add Habits as practice layer connected to other modules (one section).

## Data / API

Reuse Phase 7 tables and services. Add:

- `lib/habits/pulse.ts` — rank Daily Pulse candidate
- `lib/habits/credit.ts` — map events → matching active challenges
- Optional: extend leaderboard RPC or select to include avatar URL only if a public/opt-in photo path exists; otherwise initials
- Marketing may call a **public** read of opt-in board (security definer already; ensure anon/authenticated policy is intentional — prefer authenticated-only board on marketing with static fallback, or grant `anon` execute on `habits_leaderboard` only if product accepts public names)

**Default for this spec:** landing board fetched server-side with service role **filtered to `leaderboard_opt_in`**, exposing only display_name, level, points, streak — no emails, no private photos unless explicitly opt-in avatar field is added later. Prefer initials over vault face photos on marketing unless a dedicated public avatar is introduced.

## Testing

- Pulse ranking unit tests (priority order, empty fallbacks)
- Credit matcher unit tests (active vs inactive, wrong category ignored)
- Grooming routine check-off awards points / can complete challenge
- Landing renders opt-in rows; empty → example fallback
- Navigation still exposes Habits; IA smoke for Today + Progress

## Rollout order

1. Pulse picker + Home card
2. Collapse Habits IA / Today + Progress emphasis
3. Grooming routine check-off + credit helper
4. Soft CTAs on analyze / wardrobe / color / grooming
5. Auto-credit hooks on matching events
6. Enrich weekly AI context
7. Landing opt-in showcase + features copy
8. Docs update (`07-habits.md`, status)

## Success criteria

- A returning user sees **one** clear practice on Home without opening five Habits tabs.
- Completing a grooming step or planning a look can advance Habits without visiting `/habits` first.
- Landing shows opt-in progress social proof or honest example fallback.
- Gamification remains available but is not the first thing users see.
