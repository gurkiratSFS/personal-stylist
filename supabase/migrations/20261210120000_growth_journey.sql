-- Growth journey: milestones, monthly wraps, share cards, public featuring

alter table public.habit_profiles
  add column if not exists growth_feature_opt_in boolean not null default false;

create table public.user_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  code text not null,
  earned_at timestamptz not null default timezone('utc', now()),
  meta jsonb not null default '{}'::jsonb,
  constraint user_milestones_unique unique (user_id, code)
);

create index user_milestones_user_earned_idx
  on public.user_milestones (user_id, earned_at desc);

create table public.monthly_recaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  period_key text not null,
  stats jsonb not null default '{}'::jsonb,
  highlights text[] not null default '{}',
  viewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint monthly_recaps_period_key_check
    check (period_key ~ '^[0-9]{4}-[0-9]{2}$'),
  constraint monthly_recaps_user_period_unique unique (user_id, period_key)
);

create index monthly_recaps_user_period_idx
  on public.monthly_recaps (user_id, period_key desc);

create table public.share_cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  token text not null unique,
  expires_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  constraint share_cards_kind_check
    check (kind in ('milestone', 'monthly_wrap', 'growth_snapshot'))
);

create index share_cards_user_created_idx
  on public.share_cards (user_id, created_at desc);

create table public.featured_growth_stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null,
  blurb text not null,
  stats jsonb not null default '{}'::jsonb,
  share_card_id uuid references public.share_cards (id) on delete set null,
  approved_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index featured_growth_stories_active_idx
  on public.featured_growth_stories (is_active, approved_at desc)
  where is_active = true and approved_at is not null;

create trigger featured_growth_stories_set_updated_at
before update on public.featured_growth_stories
for each row
execute function public.set_updated_at();

alter table public.user_milestones enable row level security;
alter table public.monthly_recaps enable row level security;
alter table public.share_cards enable row level security;
alter table public.featured_growth_stories enable row level security;

create policy user_milestones_select_own
  on public.user_milestones for select
  to authenticated
  using (auth.uid() = user_id);

create policy user_milestones_insert_own
  on public.user_milestones for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy monthly_recaps_select_own
  on public.monthly_recaps for select
  to authenticated
  using (auth.uid() = user_id);

create policy monthly_recaps_update_own
  on public.monthly_recaps for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy share_cards_select_own
  on public.share_cards for select
  to authenticated
  using (auth.uid() = user_id);

create policy share_cards_insert_own
  on public.share_cards for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy featured_growth_stories_select_public_active
  on public.featured_growth_stories for select
  to anon, authenticated
  using (is_active = true and approved_at is not null);

create policy featured_growth_stories_select_own
  on public.featured_growth_stories for select
  to authenticated
  using (auth.uid() = user_id);

create policy featured_growth_stories_insert_own
  on public.featured_growth_stories for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy featured_growth_stories_update_own
  on public.featured_growth_stories for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Monthly wrap cron (1st of month 06:00 UTC)
select cron.schedule(
  'dailoom-monthly-wraps',
  '0 6 1 * *',
  $$select private.invoke_app_cron('/api/cron/monthly-wraps');$$
);
