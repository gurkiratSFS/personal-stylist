# DAILOOM — System Overview (for AI / engineers)

**Product:** DAILOOM (*Look · Live · Evolve*) — AI personal style & lifestyle companion.  
**App root:** `personal-stylist/` (Next.js app; folder name may still say personal-stylist).  
**Product blueprint:** `../OVERVIEW.md` (vision / full spec). **Phase status:** `docs/status.md`.  
**Agent rules:** `AGENTS.md`. **Design language:** `docs/design-system.md`.

This document describes **what is actually built today**, how modules connect, and which external services power them. Prefer this over inventing architecture.

---

## 1. One-sentence model

Users build a **Style DNA**, then use AI modules (Analyze, Wardrobe, Color, Grooming) that share that context; **Habits** credits real module actions; **Discover** shows sourced trends; Shopping and Assistant are staged “coming next.”

---

## 2. Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js App Router, React, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Fraunces + Source Sans 3 |
| Backend | Next.js Server Actions + Route Handlers (no separate API server) |
| Database / Auth / Storage | Supabase (Postgres + RLS, Auth, Storage, Cron → HTTP) |
| Validation | Zod (env, forms, AI JSON before persist) |
| Tests | Jest for business logic |
| Deploy | Vercel (typical); `vercel.json` present |

Business logic lives under `lib/**`. UI under `app/**` and `components/**` calls server modules / actions.

---

## 3. External services & env

Configured in `lib/env.ts`. Secrets stay server-side (never `NEXT_PUBLIC_` for secret keys).

### Required

| Variable | Service | Role |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase | Browser-safe key |
| `SUPABASE_SECRET_KEY` | Supabase | Server / service role |

### AI vision (at least one provider path)

| Variable | Service | Role |
| --- | --- | --- |
| `VISION_PROVIDER` | App | `"grok"` or `"gemini"` (optional; factory picks) |
| `XAI_API_KEY` (+ optional `XAI_MODEL`, `XAI_IMAGE_MODEL`) | xAI Grok | Outfit / wardrobe / color / grooming vision + image sims |
| `GOOGLE_GEMINI_API_KEY` (+ optional `GEMINI_MODEL`, `GEMINI_IMAGE_MODEL`) | Google Gemini | Alternate vision provider |

Adapter: `lib/ai/vision/factory.ts` → `grok.ts` / `gemini.ts`. Prompts: `lib/ai/vision/prompt.ts`.  
**Rule:** never invent scores/trends/catalogs when keys are missing — show setup / empty states.

### Trends (optional per provider)

| Variable | Service | Role |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | YouTube Data API | Trend ingest |
| `PINTEREST_ACCESS_TOKEN` (+ optional app id/secret) | Pinterest API | Trend ingest |

### Habits email / cron (optional)

| Variable | Service | Role |
| --- | --- | --- |
| `SMTP_*`, `SMTP_FROM` | SMTP | Reminder emails |
| `CRON_SECRET` | App auth | Authorize cron routes |
| `APP_URL` | App | Absolute URLs for cron callbacks |
| `INTERNAL_RUNNER_TOKEN` | App | Internal AI job runner auth |

Cron HTTP (Supabase → app):  
- `POST /api/cron/reminders`  
- `POST /api/cron/trends-refresh`  

---

## 4. App surface map

### Public / auth

- Marketing: `/`, `/features`, `/how-it-works`, `/about`, `/contact`, `/privacy`, `/terms`
- Auth (no marketing chrome): `/login`, `/signup`, `/forgot-password`, `/update-password`
- Soft onboarding: `/onboarding` (skippable essentials → Style DNA)

### Signed-in primary nav (`lib/navigation.ts`)

| Route | Module | Status |
| --- | --- | --- |
| `/home` | Home hub + Daily Pulse + first-week ladder | Live |
| `/analyze` | Outfit analyzer | Live |
| `/wardrobe` | Digital wardrobe | Live |
| `/color` | Color analysis | Live |
| `/grooming` | Grooming studio | Live |
| `/habits` | Daily practice | Live |
| `/discover` | Trends | Live |
| `/profile` | Account, Style DNA, appearance, photos | Live |
| `/shopping` | Stage page | Waiting (phase 9) |
| `/assistant` | Stage page | Waiting (phase 10) |

---

## 5. How modules connect

```mermaid
flowchart TB
  subgraph identity [Identity and DNA]
    Auth[Supabase Auth]
    Profiles[profiles]
    Style[style_profiles]
    Appearance[appearance_profiles]
    Photos[user_photos Storage]
  end

  subgraph aiModules [AI modules]
    Analyze[Outfit Analyzer]
    Wardrobe[Wardrobe]
    Color[Color Analysis]
    Grooming[Grooming Studio]
  end

  subgraph retention [Retention and discovery]
    Habits[Habits / Daily Pulse]
    Discover[Discover Trends]
  end

  Auth --> Profiles
  Style --> Analyze
  Style --> Wardrobe
  Style --> Color
  Style --> Grooming
  Style --> Discover
  Color -->|undertone + palette in prompts| Analyze
  Color -->|undertone + palette in prompts| Wardrobe
  Appearance --> Grooming
  Photos --> Color
  Photos --> Grooming
  Analyze -->|Add look to wardrobe| Wardrobe
  Analyze -->|verification event| Habits
  Wardrobe -->|combo / calendar events| Habits
  Color -->|analysis event| Habits
  Grooming -->|routine step event| Habits
  Discover -->|Recreate with closet query| Wardrobe
```

### Style DNA (shared context)

- Stored mainly in `style_profiles` (+ optional `appearance_profiles`, `color_profiles`).
- Loaded for AI via `lib/ai/vision/load-style-context.ts` (style fields + effective color undertone/palette names).
- Onboarding essentials: categories, styles, budget, climate, lifestyle.

### Canonical first-week ladder (`lib/home/ladder.ts`)

1. Style essentials  
2. Analyze first look  
3. Add ≥5 wardrobe pieces  
4. Lock colors  
5. Build first combination  
6. Plan a day  
7. Grooming (optional)  
8. Habits challenge (optional; starter auto-enrolls)

Home CTA and checklist **must** stay aligned via this ladder. Week-1 Home stays slim until first analysis + ≥1 wardrobe item.

### Hard / soft handoffs

| From → To | Behavior |
| --- | --- |
| Analyze → Wardrobe | **Hard:** “Add this look to my wardrobe” copies outfit image → `wardrobe-images`, registers item, enqueues categorize; idempotent via attribute `source_outfit_id` |
| Color → Analyze / combo AI | **Hard (prompt):** effective undertone + palette names in vision prompts |
| Discover → Wardrobe | **Soft:** `/wardrobe/combinations?fromTrend=&trendTitle=` banner |
| Modules → Habits | **Hard (credit):** `creditMatchingChallenges` when an **active** challenge matches `verification_event` |
| Home / Pulse | Auto-enrolls starter challenge `daily-outfit-intentional` if user has zero active enrollments |

---

## 6. Module internals (built behavior)

### Outfit Analyzer (`lib/outfits/*`, `app/(app)/analyze/*`)

1. Upload to Storage bucket `outfit-images` → `outfits` row.  
2. Enqueue `ai_jobs` → vision analyze → `outfit_analyses` + `outfit_recommendations`.  
3. UI: scores (styling only), strengths/improvements, follow-ups, compare, save look, **add to wardrobe**.  
4. No fake reports without vision key.

### Wardrobe (`lib/wardrobe/*`)

- Items in `wardrobe_items` (+ `wardrobe_item_attributes`); bucket `wardrobe-images`.  
- AI categorize job; manual + AI combinations; try-on preview; calendar (`outfit_calendar`).  
- Combo generation uses Style DNA + color context.

### Color (`lib/color/*`)

- Face photo → `color_profiles` (undertone, palette, overrides).  
- Explore occasions/garments; user can correct AI.

### Grooming (`lib/grooming/*`)

- Face photo → suggestions, optional labeled simulation image, barber card, routines.  
- Uses style + appearance + color undertone. Not medical advice.

### Habits (`lib/habits/*`)

- Challenges, reminders, goals, points/levels/achievements, Daily Pulse.  
- Verified challenges complete via real events (not free “Complete”).  
- Opt-in public board: RPC `habits_leaderboard` joins `habit_profiles` (opt-in) + `profiles.display_name` (marketing `PracticeShowcase`).

### Discover (`lib/trends/*`)

- Ingest YouTube / Pinterest → `trends`, `trend_media`, `trend_videos`, `trend_sources`.  
- Personalized feed + saves (`saved_inspirations`).  
- Never invent trends; degraded empty states per missing provider.

---

## 7. Data model (high level)

Migrations: `supabase/migrations/`. Types: `lib/database.types.ts`.

| Domain | Key tables |
| --- | --- |
| Account | `profiles` |
| Style | `style_profiles`, `appearance_profiles`, `user_photos`, `user_preferences` |
| Analyze | `outfits`, `outfit_analyses`, `outfit_recommendations`, `outfit_follow_ups`, `saved_looks` |
| Wardrobe | `wardrobe_items`, `wardrobe_item_attributes`, `outfit_combinations`, `outfit_combination_items`, `outfit_calendar` |
| Color | `color_profiles` |
| Grooming | `grooming_sessions`, `grooming_suggestions`, `grooming_previews`, `grooming_routines`, `grooming_routine_items`, `routine_completions` |
| Habits | `habit_profiles`, `challenges`, `user_challenges`, `reminders`, `wellness_goals`, `achievements`, `user_achievements`, `point_events` |
| Trends | `trend_sources`, `trends`, `trend_media`, `trend_videos`, `saved_inspirations` |
| Jobs / usage | `ai_jobs`, `ai_usage` |

**RLS:** private user data scoped to `auth.uid()`. Photos/images use private buckets + signed URLs and user-scoped paths.

Typical storage buckets: `outfit-images`, `wardrobe-images`, user photo vault (style-profile migration).

---

## 8. Runtime request patterns

### AI job pattern (Analyze / Wardrobe / Color / Grooming)

1. Client uploads via signed URL (or vault photo).  
2. Server action registers row + enqueues `ai_jobs`.  
3. `after()` / runner triggers processing with service client.  
4. Zod-validate model JSON → persist → pending page polls → results UI.  
5. Optional: emit habits verification event.

### Server vs client

- Prefer Server Components for data pages.  
- Mutations: `"use server"` actions in `app/**/actions.ts`.  
- Service role (`lib/supabase/admin.ts`) for jobs, cron, cross-user-safe ops.  
- User-scoped client (`lib/supabase/server.ts` / `client.ts`) for session RLS.

---

## 9. Repo map (where to look)

| Concern | Path |
| --- | --- |
| Routes | `app/(marketing)`, `app/(auth)`, `app/(onboarding)`, `app/(app)` |
| Nav | `lib/navigation.ts` |
| Brand | `lib/brand.ts` |
| Env | `lib/env.ts` |
| Vision AI | `lib/ai/vision/` |
| Home ladder | `lib/home/ladder.ts` |
| Module services | `lib/outfits`, `lib/wardrobe`, `lib/color`, `lib/grooming`, `lib/habits`, `lib/trends` |
| Phase docs | `docs/phases/*.md` |
| Schema | `supabase/migrations/` |

---

## 10. Product rules (do not violate)

1. **Honesty:** No fake analyses, trends, or product catalogs. Missing keys → setup/empty states. Shopping/Assistant stay stage pages until real.  
2. **Styling scores ≠ worth scores:** Never judge attractiveness, identity, or medical conditions.  
3. **Phase discipline:** Prefer finishing connections over starting Shopping/Assistant early.  
4. **Privacy:** Consent before AI; private storage; deletable photos.  
5. **Validate AI output** with Zod before show/store.  
6. **Assistant (future):** allowlisted tools only — no raw SQL.

---

## 11. Not built yet

- Phase 9 Shopping (marketplaces, wishlist, affiliates).  
- Phase 10 AI Assistant (tool-calling control plane).  
- Full garment-split from outfit photo into multiple wardrobe items (current handoff = one look image → one wardrobe item + categorize).  
- Deep Discover “AI recreate look” (query banner only).

---

## 12. Suggested reading order for an AI agent

1. This file (`docs/SYSTEM-OVERVIEW.md`)  
2. `docs/status.md` + `AGENTS.md`  
3. `lib/navigation.ts` + `lib/home/ladder.ts`  
4. Relevant `lib/<module>/service.ts` + `docs/phases/0X-*.md`  
5. Only then `../OVERVIEW.md` for future vision (do not treat unbuilt modules as shipped)
