-- Phase 5: personal color analysis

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
      'color_analysis'
    )
  );

alter table public.user_photos
  drop constraint user_photos_photo_type_check;

alter table public.user_photos
  add constraint user_photos_photo_type_check
  check (photo_type in ('face', 'full_body', 'other', 'color'));

create table public.color_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  undertone_estimate text not null,
  undertone_override text,
  palette jsonb not null default '[]'::jsonb,
  palette_override jsonb,
  confidence text not null default 'medium',
  summary text,
  user_corrections jsonb not null default '{}'::jsonb,
  source_photo_id uuid references public.user_photos (id) on delete set null,
  source_photo_path text,
  job_id uuid references public.ai_jobs (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint color_profiles_user_id_unique unique (user_id),
  constraint color_profiles_undertone_estimate_check
    check (undertone_estimate in ('warm', 'cool', 'neutral')),
  constraint color_profiles_undertone_override_check
    check (
      undertone_override is null
      or undertone_override in ('warm', 'cool', 'neutral')
    ),
  constraint color_profiles_confidence_check
    check (confidence in ('low', 'medium', 'high'))
);

create index color_profiles_user_id_idx on public.color_profiles (user_id);

create trigger color_profiles_set_updated_at
before update on public.color_profiles
for each row
execute function public.set_updated_at();

alter table public.color_profiles enable row level security;

create policy "color_profiles_select_own"
on public.color_profiles for select to authenticated
using (auth.uid() = user_id);

create policy "color_profiles_insert_own"
on public.color_profiles for insert to authenticated
with check (auth.uid() = user_id);

create policy "color_profiles_update_own"
on public.color_profiles for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "color_profiles_delete_own"
on public.color_profiles for delete to authenticated
using (auth.uid() = user_id);
