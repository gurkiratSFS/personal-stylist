# Phase 5 — Personal Color Analysis

## What shipped

- Live `/color` module: Overview, Analyze, Results, Explore
- Table: `color_profiles` (one row per user) with estimate + optional overrides
- Extended `ai_jobs` with `color_analysis`; `user_photos.photo_type` includes `color`
- Vision adapter: `analyzeColor` (Gemini prompt + JSON schema; Zod-validated)
- Background jobs via `after()` → bearer-auth `/api/ai/color/run`
- Vault face photo **or** new upload; AI consent required before enqueue
- User corrections for undertone (effective values for later phases)
- Optional “Update appearance preference” (does **not** auto-overwrite)
- Deterministic occasion palettes + garment-color suggestions (work without vision key)
- Setup-required UI when Gemini key is missing

## Migration

`supabase/migrations/20261207123609_color_analysis.sql`

Push with:

```bash
# PowerShell
$env:SUPABASE_ACCESS_TOKEN="…"
$env:SUPABASE_DB_PASSWORD="…"   # from DB_PASSWORD in .env
npx supabase db push --remote --yes
```

## Environment

Reuses Phase 3 server-only vars (see `.env.example`):

- `GOOGLE_GEMINI_API_KEY`
- `GEMINI_MODEL`
- `INTERNAL_RUNNER_TOKEN`
- `APP_URL`

No new public env vars.

## User flow

1. Open Color → Analyze → pick vault face photo **or** upload new JPEG/PNG/WebP
2. Confirm AI processing consent → queued job → pending poller (leave-without-yank)
3. Results: undertone explanation, palette, confidence, clothing tips
4. Correct undertone (or clear override); optionally sync to appearance preference
5. Explore: occasion combination palettes; start from a garment color for pairings
6. Without vision key: setup banner on Analyze; Explore still works with a chosen undertone

## Privacy / safety

- Visible characteristics only — no medical, dermatology, or ethnicity labels
- Own-row RLS on `color_profiles`; photos under private `user-photos/{userId}/…`
- Consent required before analysis; images not used for model training
- Foreign / missing photo ownership rejected in service layer
- Invalid model payloads rejected with Zod (`invalid_model_response`)

## Jest

```bash
npm test
```

Coverage includes: palette/undertone schema bounds, effective override helpers, ownership paths, missing-key / consent error gates, occasion & garment suggestions, nav/auth availability.

## Manual checklist

- [ ] Vault face photo → analyze → results
- [ ] Correct undertone → overview shows override
- [ ] Explore occasion palettes for warm/cool/neutral
- [ ] Garment color suggest returns complementary pieces
- [ ] New upload path registers `photo_type=color` and analyzes
- [ ] No vision key → Analyze setup state; Explore still usable
- [ ] Second account cannot see first account’s color profile
- [ ] Nav shows Color as available after Wardrobe
- [ ] Clear override restores estimate
- [ ] Update appearance preference copies effective undertone only when clicked

## Explicitly out of scope

- Medical skin diagnosis, ethnicity labels, body judgments
- Generated face-in-palette / try-on images
- Shopping links (Phase 9)
- Assistant tool `get_color_recommendations` (Phase 10)
- Auto-mutating Style DNA / appearance without confirmation
