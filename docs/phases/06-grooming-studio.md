# Phase 6 — Grooming Studio

## What shipped

- Live `/grooming` module: Overview, Analyze, Results, Routines
- Tables: `grooming_sessions`, `grooming_suggestions`, `grooming_previews`, `grooming_routines`, `grooming_routine_items`
- Extended `ai_jobs` with `grooming_suggest` and `grooming_preview`
- `user_photos.photo_type` includes `grooming`
- Vision: `suggestGrooming` (Gemini JSON + Zod)
- Image: Gemini preview generator (`GEMINI_IMAGE_MODEL`, default `gemini-2.5-flash-image`)
- Hero preview auto after suggest; additional previews on demand
- Vault face photo **or** new upload; AI consent required
- Barber card + non-diagnostic routines
- Grooming promoted to primary nav
- Setup state when Gemini key is missing; partial session if preview fails

## Migration

`supabase/migrations/20261208120000_grooming_studio.sql`

```bash
npx supabase db push --remote --yes
```

## Environment

- `GOOGLE_GEMINI_API_KEY` (required for suggest + preview)
- `GEMINI_MODEL` (suggest JSON)
- `GEMINI_IMAGE_MODEL` (optional; defaults to `gemini-2.5-flash-image`)
- `INTERNAL_RUNNER_TOKEN`, `APP_URL`

## User flow

1. Open Grooming → Analyze → vault face photo or upload
2. Consent to AI → queued suggest job → pending poller
3. Results: barber card, suggestions, hero simulation (labeled)
4. Generate simulation for other suggestions on demand
5. Routines from the latest session

## Privacy / safety

- Private photo + preview storage with signed URLs
- Previews labeled as simulations; prompts keep face recognizable
- Routine/suggestion copy rejects diagnostic language (Jest)
- No product links or reminder delivery

## Manual checklist

- [ ] Analyze with vault photo completes to results
- [ ] New upload path works with consent
- [ ] Hero preview appears when image model works
- [ ] On-demand preview for a non-hero suggestion
- [ ] Missing key shows setup; no fake previews
- [ ] Grooming in primary sidebar and mobile drawer
- [ ] Leave pending page without yank; progress continues

## Out of scope

- Shopping links (Phase 9)
- Habit reminders (Phase 7)
- Medical diagnosis / attractiveness scoring
