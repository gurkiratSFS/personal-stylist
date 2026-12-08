# Habits Daily Pulse Implementation Plan

> **For agentic workers:** Implement task-by-task. Spec: `docs/superpowers/specs/2026-12-08-habits-daily-pulse-design.md`

**Goal:** Make Habits a Home-first practice layer connected to live modules, with collapsed IA and opt-in landing showcase.

**Architecture:** Pure `pulse` + `credit` helpers; Home Pulse card; soft CTA component; event hooks in existing services; marketing board via service-role opt-in read.

**Tech stack:** Existing Next.js / Supabase / Jest Habits stack.

## Global constraints

- Practice-first copy; no diagnostic language
- Auto-credit only for matching **active** challenges
- Landing never shows non-opt-in users; initials not vault faces
- Do not invent fake live leaderboard rows (labeled examples OK when empty)

## Tasks

### Task 1: pulse + credit libs + tests
- Create `lib/habits/pulse.ts`, `lib/habits/credit.ts`, tests
- Pulse ranks candidates per spec order
- Credit maps events → challenge slugs/categories

### Task 2: Home Daily Pulse card
- Extend insights or call pulse builder
- `components/habits/daily-pulse-card.tsx` on Home

### Task 3: Collapse Habits IA
- Subnav Today + Progress primary; secondary links
- Today page uses pulse card + slim lists

### Task 4: Grooming check-off + credit
- Wire `completeRoutineItemAction` on routines UI
- Call credit helper for grooming events

### Task 5: Soft CTAs
- Shared `PracticeNudge` client component
- Mount on analyze results, wardrobe combo/calendar, color results, grooming

### Task 6: Event auto-credit hooks
- Hook wardrobe calendar/combo, color save, outfit analysis complete, grooming step

### Task 7: Enrich weekly AI context
- Pass analysis/color/calendar/routine signals into weekly challenge prompt

### Task 8: Landing + docs
- Opt-in board section + features copy + update `07-habits.md`
