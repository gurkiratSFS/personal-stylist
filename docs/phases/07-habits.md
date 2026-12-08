# Phase 7 — Habits (Daily Pulse)

Practice layer over Analyze, Wardrobe, Color, and Grooming — not a standalone chore studio.

## Product

- **Home Daily Pulse** — one personalized focus card (streak + CTA)
- **`/habits` Today** — pulse detail + due reminders + active practice
- **`/habits/progress`** — points, levels, achievements, opt-in leaderboard
- Challenges / reminders / goals remain available as secondary links
- Soft practice nudges after analyze, wardrobe combos, color results, grooming routines
- **Action-only points:** verified challenges complete via real app events (no free Complete); journal challenges need a short note
- Auto-credit when an **active** matching challenge aligns with a real action (combo, calendar, color analysis, outfit analysis, grooming step, reminder/goal create)
- Auto-enroll starter seed `daily-outfit-intentional` when the user has zero active challenges (Home / Daily Pulse)
- Weekly AI challenge enriched with style/color/calendar/routine context (seed fallback)

## Ops

- SMTP + Supabase Cron → `POST https://personalstylist-beep.vercel.app/api/cron/reminders` (Vault `dailoom_cron_secret`)
- Landing practice board: opt-in members via service-role RPC; labeled examples when empty

## Docs

- Spec: `docs/superpowers/specs/2026-12-08-habits-daily-pulse-design.md`
- Plan: `docs/superpowers/plans/2026-12-08-habits-daily-pulse.md`
