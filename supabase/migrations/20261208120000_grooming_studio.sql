-- Phase 6: Grooming studio

alter table public.ai_jobs
  drop constraint ai_jobs_job_type_check;

alter table public.ai_jobs
  add constraint ai_jobs_job_type_check
  check (
    job_type in (
      'outfit_analysis',
      'outfit_follow_up',
      'outfit_compare',
      'wardrobe_categorize',
      'wardrobe_generate_combinations',
      'color_analysis',
      'grooming_suggest',
      'grooming_preview'
    )
  );

alter table public.user_photos
  drop constraint user_photos_photo_type_check;

alter table public.user_photos
  add constraint user_photos_photo_type_check
  check (photo_type in ('face', 'full_body', 'other', 'color', 'grooming'));

create table public.grooming_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_photo_id uuid references public.user_photos (id) on delete set null,
  source_photo_path text not null,
  consent_ai_processing text not null default 'granted',
  summary text,
  confidence text not null default 'medium',
  barber_card jsonb not null default '{}'::jsonb,
  suggest_job_id uuid references public.ai_jobs (id) on delete set null,
  status text not null default 'ready',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint grooming_sessions_confidence_check
    check (confidence in ('low', 'medium', 'high')),
  constraint grooming_sessions_status_check
    check (status in ('ready', 'partial', 'failed')),
  constraint grooming_sessions_consent_check
    check (consent_ai_processing in ('granted', 'denied', 'unknown'))
);

create index grooming_sessions_user_id_created_at_idx
  on public.grooming_sessions (user_id, created_at desc);

create trigger grooming_sessions_set_updated_at
before update on public.grooming_sessions
for each row
execute function public.set_updated_at();

create table public.grooming_suggestions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.grooming_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rank integer not null,
  kind text not null,
  title text not null,
  rationale text not null,
  hair jsonb,
  beard jsonb,
  is_hero_candidate boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint grooming_suggestions_kind_check
    check (kind in ('hair', 'beard', 'combined')),
  constraint grooming_suggestions_rank_check
    check (rank >= 1 and rank <= 12)
);

create index grooming_suggestions_session_id_rank_idx
  on public.grooming_suggestions (session_id, rank);

create trigger grooming_suggestions_set_updated_at
before update on public.grooming_suggestions
for each row
execute function public.set_updated_at();

create table public.grooming_previews (
  id uuid primary key default gen_random_uuid(),
  suggestion_id uuid not null references public.grooming_suggestions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  storage_path text not null,
  job_id uuid references public.ai_jobs (id) on delete set null,
  label text not null default 'Simulation — keep the face recognizable; not a guaranteed real-world result.',
  is_hero boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index grooming_previews_suggestion_id_idx
  on public.grooming_previews (suggestion_id);

create trigger grooming_previews_set_updated_at
before update on public.grooming_previews
for each row
execute function public.set_updated_at();

create table public.grooming_routines (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.grooming_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  category text not null,
  disclaimer text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint grooming_routines_category_check
    check (category in ('skincare', 'haircare', 'grooming'))
);

create index grooming_routines_session_id_idx
  on public.grooming_routines (session_id);

create trigger grooming_routines_set_updated_at
before update on public.grooming_routines
for each row
execute function public.set_updated_at();

create table public.grooming_routine_items (
  id uuid primary key default gen_random_uuid(),
  routine_id uuid not null references public.grooming_routines (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  step_order integer not null,
  instruction text not null,
  frequency text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint grooming_routine_items_step_order_check
    check (step_order >= 1 and step_order <= 20)
);

create index grooming_routine_items_routine_id_idx
  on public.grooming_routine_items (routine_id, step_order);

create trigger grooming_routine_items_set_updated_at
before update on public.grooming_routine_items
for each row
execute function public.set_updated_at();

alter table public.grooming_sessions enable row level security;
alter table public.grooming_suggestions enable row level security;
alter table public.grooming_previews enable row level security;
alter table public.grooming_routines enable row level security;
alter table public.grooming_routine_items enable row level security;

create policy "grooming_sessions_select_own"
on public.grooming_sessions for select to authenticated
using (auth.uid() = user_id);

create policy "grooming_sessions_insert_own"
on public.grooming_sessions for insert to authenticated
with check (auth.uid() = user_id);

create policy "grooming_sessions_update_own"
on public.grooming_sessions for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "grooming_sessions_delete_own"
on public.grooming_sessions for delete to authenticated
using (auth.uid() = user_id);

create policy "grooming_suggestions_select_own"
on public.grooming_suggestions for select to authenticated
using (auth.uid() = user_id);

create policy "grooming_suggestions_insert_own"
on public.grooming_suggestions for insert to authenticated
with check (auth.uid() = user_id);

create policy "grooming_suggestions_update_own"
on public.grooming_suggestions for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "grooming_suggestions_delete_own"
on public.grooming_suggestions for delete to authenticated
using (auth.uid() = user_id);

create policy "grooming_previews_select_own"
on public.grooming_previews for select to authenticated
using (auth.uid() = user_id);

create policy "grooming_previews_insert_own"
on public.grooming_previews for insert to authenticated
with check (auth.uid() = user_id);

create policy "grooming_previews_update_own"
on public.grooming_previews for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "grooming_previews_delete_own"
on public.grooming_previews for delete to authenticated
using (auth.uid() = user_id);

create policy "grooming_routines_select_own"
on public.grooming_routines for select to authenticated
using (auth.uid() = user_id);

create policy "grooming_routines_insert_own"
on public.grooming_routines for insert to authenticated
with check (auth.uid() = user_id);

create policy "grooming_routines_update_own"
on public.grooming_routines for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "grooming_routines_delete_own"
on public.grooming_routines for delete to authenticated
using (auth.uid() = user_id);

create policy "grooming_routine_items_select_own"
on public.grooming_routine_items for select to authenticated
using (auth.uid() = user_id);

create policy "grooming_routine_items_insert_own"
on public.grooming_routine_items for insert to authenticated
with check (auth.uid() = user_id);

create policy "grooming_routine_items_update_own"
on public.grooming_routine_items for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "grooming_routine_items_delete_own"
on public.grooming_routine_items for delete to authenticated
using (auth.uid() = user_id);
