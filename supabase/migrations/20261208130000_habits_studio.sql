-- Phase 7: Habits studio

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
      'grooming_preview',
      'habits_weekly_challenge'
    )
  );

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null,
  category text not null,
  cadence text not null,
  points_reward integer not null default 10,
  is_active boolean not null default true,
  source text not null default 'seed',
  created_at timestamptz not null default timezone('utc', now()),
  constraint challenges_category_check
    check (category in ('style', 'grooming', 'wellness', 'color')),
  constraint challenges_cadence_check
    check (cadence in ('daily', 'weekly', 'one_time')),
  constraint challenges_source_check
    check (source in ('seed', 'ai')),
  constraint challenges_points_reward_check
    check (points_reward >= 0 and points_reward <= 1000)
);

create index challenges_active_category_idx
  on public.challenges (is_active, category);

create table public.user_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  challenge_id uuid not null references public.challenges (id) on delete cascade,
  status text not null default 'active',
  enrolled_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  period_key text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint user_challenges_status_check
    check (status in ('active', 'completed', 'skipped')),
  constraint user_challenges_period_unique
    unique (user_id, challenge_id, period_key)
);

create index user_challenges_user_status_idx
  on public.user_challenges (user_id, status, enrolled_at desc);

create trigger user_challenges_set_updated_at
before update on public.user_challenges
for each row
execute function public.set_updated_at();

create table public.wellness_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  target_count integer not null default 1,
  frequency text not null default 'daily',
  category text not null default 'wellness',
  status text not null default 'active',
  progress_count integer not null default 0,
  period_key text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint wellness_goals_frequency_check
    check (frequency in ('daily', 'weekly')),
  constraint wellness_goals_category_check
    check (category in ('style', 'grooming', 'wellness', 'color')),
  constraint wellness_goals_status_check
    check (status in ('active', 'completed', 'paused', 'archived')),
  constraint wellness_goals_target_check
    check (target_count >= 1 and target_count <= 100),
  constraint wellness_goals_progress_check
    check (progress_count >= 0)
);

create index wellness_goals_user_status_idx
  on public.wellness_goals (user_id, status, created_at desc);

create trigger wellness_goals_set_updated_at
before update on public.wellness_goals
for each row
execute function public.set_updated_at();

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  reminder_type text not null default 'custom',
  scheduled_at timestamptz not null,
  timezone_at_schedule text not null default 'UTC',
  recurrence text not null default 'none',
  status text not null default 'pending',
  channel text not null default 'both',
  last_error text,
  related_goal_id uuid references public.wellness_goals (id) on delete set null,
  related_routine_item_id uuid references public.grooming_routine_items (id) on delete set null,
  sent_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint reminders_type_check
    check (reminder_type in ('style', 'grooming', 'wellness', 'custom')),
  constraint reminders_recurrence_check
    check (recurrence in ('none', 'daily', 'weekly')),
  constraint reminders_status_check
    check (status in ('pending', 'sending', 'sent', 'failed', 'paused', 'cancelled')),
  constraint reminders_channel_check
    check (channel in ('in_app', 'email', 'both'))
);

create index reminders_due_claim_idx
  on public.reminders (status, scheduled_at)
  where status = 'pending';

create index reminders_user_scheduled_idx
  on public.reminders (user_id, scheduled_at desc);

create trigger reminders_set_updated_at
before update on public.reminders
for each row
execute function public.set_updated_at();

create table public.routine_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  routine_item_id uuid not null references public.grooming_routine_items (id) on delete cascade,
  completed_on date not null,
  completed_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  constraint routine_completions_day_unique
    unique (user_id, routine_item_id, completed_on)
);

create index routine_completions_user_day_idx
  on public.routine_completions (user_id, completed_on desc);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  title text not null,
  description text not null,
  threshold_type text not null,
  threshold_value integer not null,
  points_bonus integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  constraint achievements_threshold_type_check
    check (threshold_type in (
      'challenges_completed',
      'streak_days',
      'points_total',
      'goals_completed',
      'reminders_honored'
    )),
  constraint achievements_threshold_value_check
    check (threshold_value >= 1)
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default timezone('utc', now()),
  constraint user_achievements_unique
    unique (user_id, achievement_id)
);

create index user_achievements_user_idx
  on public.user_achievements (user_id, earned_at desc);

create table public.habit_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  points integer not null default 0,
  level integer not null default 1,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  last_activity_on date,
  leaderboard_opt_in boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint habit_profiles_points_check check (points >= 0),
  constraint habit_profiles_level_check check (level >= 1 and level <= 100),
  constraint habit_profiles_streak_check check (current_streak >= 0 and longest_streak >= 0)
);

create trigger habit_profiles_set_updated_at
before update on public.habit_profiles
for each row
execute function public.set_updated_at();

create table public.point_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount integer not null,
  reason text not null,
  ref_type text,
  ref_id uuid,
  created_at timestamptz not null default timezone('utc', now()),
  constraint point_events_amount_check check (amount <> 0)
);

create index point_events_user_created_idx
  on public.point_events (user_id, created_at desc);

-- Seeds: challenges
insert into public.challenges (slug, title, description, category, cadence, points_reward, source) values
  ('daily-outfit-intentional', 'Wear with intention', 'Pick one outfit today and note why it fits the occasion.', 'style', 'daily', 15, 'seed'),
  ('daily-color-accent', 'One color accent', 'Add a single accent color that complements your palette.', 'color', 'daily', 15, 'seed'),
  ('daily-grooming-tidy', 'Five-minute tidy', 'Spend five minutes tidying hair or facial hair edges.', 'grooming', 'daily', 10, 'seed'),
  ('daily-wardrobe-reuse', 'Reach for owned pieces', 'Build today''s look only from clothes you already own.', 'style', 'daily', 15, 'seed'),
  ('weekly-try-combo', 'New combination', 'Create one wardrobe combination you have not worn this month.', 'style', 'weekly', 40, 'seed'),
  ('weekly-grooming-plan', 'Follow a grooming plan', 'Complete at least three steps from a saved grooming routine.', 'grooming', 'weekly', 40, 'seed'),
  ('weekly-color-explore', 'Palette practice', 'Wear two pieces from your personal color palette in one week.', 'color', 'weekly', 35, 'seed'),
  ('weekly-style-journal', 'Style notes', 'Write three short notes about what felt confident this week.', 'style', 'weekly', 30, 'seed'),
  ('one-time-vault-photo', 'Refresh a vault photo', 'Add or update one face or full-body photo in your vault.', 'style', 'one_time', 25, 'seed'),
  ('one-time-profile-dna', 'Polish Style DNA', 'Review Style DNA preferences and update anything outdated.', 'style', 'one_time', 20, 'seed'),
  ('one-time-first-reminder', 'Set your first reminder', 'Create a reminder for a grooming or style habit you want to keep.', 'wellness', 'one_time', 20, 'seed'),
  ('one-time-first-goal', 'Set a practice goal', 'Create a personal goal with a daily or weekly target.', 'wellness', 'one_time', 20, 'seed');

-- Seeds: achievements
insert into public.achievements (code, title, description, threshold_type, threshold_value, points_bonus) values
  ('first_challenge', 'First finish', 'Complete your first challenge.', 'challenges_completed', 1, 10),
  ('challenge_streak_5', 'Five finishes', 'Complete five challenges.', 'challenges_completed', 5, 25),
  ('challenge_streak_15', 'Fifteen finishes', 'Complete fifteen challenges.', 'challenges_completed', 15, 50),
  ('streak_3', 'Three-day rhythm', 'Keep a three-day activity streak.', 'streak_days', 3, 15),
  ('streak_7', 'Week of practice', 'Keep a seven-day activity streak.', 'streak_days', 7, 40),
  ('points_100', 'Century club', 'Earn 100 practice points.', 'points_total', 100, 20),
  ('points_500', 'Practice pro', 'Earn 500 practice points.', 'points_total', 500, 50),
  ('goal_first', 'Goal setter', 'Complete your first personal goal.', 'goals_completed', 1, 15);

alter table public.challenges enable row level security;
alter table public.user_challenges enable row level security;
alter table public.wellness_goals enable row level security;
alter table public.reminders enable row level security;
alter table public.routine_completions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.habit_profiles enable row level security;
alter table public.point_events enable row level security;

create policy challenges_select_authenticated
  on public.challenges for select
  to authenticated
  using (true);

create policy achievements_select_authenticated
  on public.achievements for select
  to authenticated
  using (true);

create policy user_challenges_select_own
  on public.user_challenges for select
  to authenticated
  using (auth.uid() = user_id);

create policy user_challenges_insert_own
  on public.user_challenges for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy user_challenges_update_own
  on public.user_challenges for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy user_challenges_delete_own
  on public.user_challenges for delete
  to authenticated
  using (auth.uid() = user_id);

create policy wellness_goals_select_own
  on public.wellness_goals for select
  to authenticated
  using (auth.uid() = user_id);

create policy wellness_goals_insert_own
  on public.wellness_goals for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy wellness_goals_update_own
  on public.wellness_goals for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy wellness_goals_delete_own
  on public.wellness_goals for delete
  to authenticated
  using (auth.uid() = user_id);

create policy reminders_select_own
  on public.reminders for select
  to authenticated
  using (auth.uid() = user_id);

create policy reminders_insert_own
  on public.reminders for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy reminders_update_own
  on public.reminders for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy reminders_delete_own
  on public.reminders for delete
  to authenticated
  using (auth.uid() = user_id);

create policy routine_completions_select_own
  on public.routine_completions for select
  to authenticated
  using (auth.uid() = user_id);

create policy routine_completions_insert_own
  on public.routine_completions for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy routine_completions_delete_own
  on public.routine_completions for delete
  to authenticated
  using (auth.uid() = user_id);

create policy user_achievements_select_own
  on public.user_achievements for select
  to authenticated
  using (auth.uid() = user_id);

create policy user_achievements_insert_own
  on public.user_achievements for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy habit_profiles_select_own
  on public.habit_profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy habit_profiles_insert_own
  on public.habit_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy habit_profiles_update_own
  on public.habit_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy point_events_select_own
  on public.point_events for select
  to authenticated
  using (auth.uid() = user_id);

create policy point_events_insert_own
  on public.point_events for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Opt-in leaderboard (authenticated callers only see opted-in rows)
create or replace function public.habits_leaderboard(result_limit integer default 20)
returns table (
  user_id uuid,
  display_name text,
  points integer,
  level integer,
  current_streak integer
)
language sql
security definer
set search_path = public
as $$
  select
    hp.user_id,
    coalesce(nullif(trim(p.display_name), ''), 'Stylist') as display_name,
    hp.points,
    hp.level,
    hp.current_streak
  from public.habit_profiles hp
  join public.profiles p on p.id = hp.user_id
  where hp.leaderboard_opt_in = true
  order by hp.points desc, hp.level desc, hp.current_streak desc
  limit greatest(1, least(coalesce(result_limit, 20), 50));
$$;

revoke all on function public.habits_leaderboard(integer) from public;
grant execute on function public.habits_leaderboard(integer) to authenticated;
