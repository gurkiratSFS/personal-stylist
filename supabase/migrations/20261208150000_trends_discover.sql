-- Phase 8: Discover / Trends

create table public.trend_sources (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_id text not null,
  name text not null,
  homepage_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint trend_sources_provider_check
    check (provider in ('youtube', 'pinterest')),
  constraint trend_sources_provider_external_unique
    unique (provider, external_id)
);

create trigger trend_sources_set_updated_at
before update on public.trend_sources
for each row
execute function public.set_updated_at();

create table public.trends (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null,
  region text not null default 'global',
  status text not null default 'unknown',
  source_url text not null,
  published_at timestamptz not null,
  freshness_computed_at timestamptz not null default timezone('utc', now()),
  provider text not null,
  external_key text not null,
  source_id uuid references public.trend_sources (id) on delete set null,
  raw_metadata jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint trends_category_check
    check (category in ('fashion', 'footwear', 'accessories', 'beauty', 'grooming')),
  constraint trends_status_check
    check (status in ('emerging', 'growing', 'established', 'unknown')),
  constraint trends_provider_check
    check (provider in ('youtube', 'pinterest')),
  constraint trends_provider_external_key_unique
    unique (provider, external_key),
  constraint trends_source_url_check
    check (char_length(trim(source_url)) > 0)
);

create index trends_feed_idx
  on public.trends (is_active, published_at desc);

create index trends_category_region_idx
  on public.trends (category, region, published_at desc);

create trigger trends_set_updated_at
before update on public.trends
for each row
execute function public.set_updated_at();

create table public.trend_media (
  id uuid primary key default gen_random_uuid(),
  trend_id uuid not null references public.trends (id) on delete cascade,
  media_type text not null,
  media_url text not null,
  width integer,
  height integer,
  sort_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  constraint trend_media_type_check
    check (media_type in ('image', 'video_thumb'))
);

create index trend_media_trend_id_idx
  on public.trend_media (trend_id, sort_order);

create table public.trend_videos (
  id uuid primary key default gen_random_uuid(),
  trend_id uuid not null references public.trends (id) on delete cascade,
  platform text not null,
  video_id text not null,
  title text not null,
  thumbnail_url text,
  embed_url text,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint trend_videos_platform_check
    check (platform in ('youtube', 'pinterest', 'other')),
  constraint trend_videos_unique
    unique (trend_id, platform, video_id)
);

create index trend_videos_trend_id_idx
  on public.trend_videos (trend_id);

create table public.saved_inspirations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  trend_id uuid not null references public.trends (id) on delete cascade,
  video_id uuid references public.trend_videos (id) on delete set null,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint saved_inspirations_user_trend_unique
    unique (user_id, trend_id)
);

create index saved_inspirations_user_created_idx
  on public.saved_inspirations (user_id, created_at desc);

alter table public.trend_sources enable row level security;
alter table public.trends enable row level security;
alter table public.trend_media enable row level security;
alter table public.trend_videos enable row level security;
alter table public.saved_inspirations enable row level security;

create policy trend_sources_select_authenticated
  on public.trend_sources for select
  to authenticated
  using (true);

create policy trends_select_authenticated
  on public.trends for select
  to authenticated
  using (is_active = true);

create policy trend_media_select_authenticated
  on public.trend_media for select
  to authenticated
  using (
    exists (
      select 1 from public.trends t
      where t.id = trend_id and t.is_active = true
    )
  );

create policy trend_videos_select_authenticated
  on public.trend_videos for select
  to authenticated
  using (
    exists (
      select 1 from public.trends t
      where t.id = trend_id and t.is_active = true
    )
  );

create policy saved_inspirations_select_own
  on public.saved_inspirations for select
  to authenticated
  using (auth.uid() = user_id);

create policy saved_inspirations_insert_own
  on public.saved_inspirations for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy saved_inspirations_update_own
  on public.saved_inspirations for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy saved_inspirations_delete_own
  on public.saved_inspirations for delete
  to authenticated
  using (auth.uid() = user_id);

-- Seed provider source rows (catalog anchors)
insert into public.trend_sources (provider, external_id, name, homepage_url) values
  ('youtube', 'youtube', 'YouTube', 'https://www.youtube.com'),
  ('pinterest', 'pinterest', 'Pinterest', 'https://www.pinterest.com');
