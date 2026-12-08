# Phase 8 — Discover / Trends

Live trend product over YouTube Data API and Pinterest API — never invented filler.

## Product

- **`/discover`** — personalized feed (For you / Global / Your country), category chips, freshness badges, provider attribution
- **`/discover/[trendId]`** — media, YouTube embed when available, source link, save/unsave, soft wardrobe/color links
- **`/discover/saved`** — private `saved_inspirations`
- Home **Fresh this week** strip from latest active trends
- Per-provider degraded states when a key/quota is missing; empty setup state when neither is configured

## Data

- `trend_sources`, `trends`, `trend_media`, `trend_videos`, `saved_inspirations`
- Ingest rejects drafts without `source_url` and `published_at`
- Freshness: Fresh (&lt;7d), Recent (&lt;30d), Older
- RLS: authenticated read on public trend tables; saves own CRUD only

## Ops

- Env: `YOUTUBE_API_KEY`, `PINTEREST_ACCESS_TOKEN` (optional app id/secret), reuse `CRON_SECRET` / `APP_URL`
- Supabase Cron every 6 hours → `POST …/api/cron/trends-refresh` (see `supabase/migrations/20261208170000_supabase_cron_http.sql`)
- Idempotent upsert on `(provider, external_key)`; one provider failure does not abort the other

## Out of scope

- Instagram / scrapers
- Assistant tools `search_trends` / `search_trend_videos` (Phase 10; schema ready)
