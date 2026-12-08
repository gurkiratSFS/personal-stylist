-- Action-only challenge verification

alter table public.challenges
  add column if not exists completion_mode text not null default 'verified_event',
  add column if not exists verification_event text,
  add column if not exists action_href text,
  add column if not exists action_label text;

alter table public.challenges
  drop constraint if exists challenges_completion_mode_check;

alter table public.challenges
  add constraint challenges_completion_mode_check
  check (completion_mode in ('verified_event', 'journal'));

alter table public.user_challenges
  add column if not exists completion_source text,
  add column if not exists journal_note text;

alter table public.user_challenges
  drop constraint if exists user_challenges_completion_source_check;

alter table public.user_challenges
  add constraint user_challenges_completion_source_check
  check (
    completion_source is null
    or completion_source in ('verified_event', 'journal')
  );

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'outfit_analysis',
  action_href = '/analyze?new=1',
  action_label = 'Analyze a look'
where slug = 'daily-outfit-intentional';

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'color_analysis',
  action_href = '/color/explore',
  action_label = 'Explore your palette'
where slug = 'daily-color-accent';

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'grooming_routine_step',
  action_href = '/grooming/routines',
  action_label = 'Check off a routine step'
where slug in ('daily-grooming-tidy', 'weekly-grooming-plan');

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'combination_created',
  action_href = '/wardrobe/combinations',
  action_label = 'Build a combination'
where slug in ('daily-wardrobe-reuse', 'weekly-try-combo');

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'color_analysis',
  action_href = '/color?new=1',
  action_label = 'Run or explore color'
where slug = 'weekly-color-explore';

update public.challenges set
  completion_mode = 'journal',
  verification_event = null,
  action_href = '/habits/challenges',
  action_label = 'Add a style note',
  points_reward = 10
where slug = 'weekly-style-journal';

update public.challenges set
  completion_mode = 'journal',
  verification_event = null,
  action_href = '/profile#photos',
  action_label = 'Update vault photo + note',
  points_reward = 10
where slug = 'one-time-vault-photo';

update public.challenges set
  completion_mode = 'journal',
  verification_event = null,
  action_href = '/profile#style-dna',
  action_label = 'Review Style DNA + note',
  points_reward = 8
where slug = 'one-time-profile-dna';

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'reminder_created',
  action_href = '/habits/reminders',
  action_label = 'Create a reminder'
where slug = 'one-time-first-reminder';

update public.challenges set
  completion_mode = 'verified_event',
  verification_event = 'goal_created',
  action_href = '/habits/goals',
  action_label = 'Create a goal'
where slug = 'one-time-first-goal';

-- Default any remaining AI challenges to verified style analysis unless journal
update public.challenges set
  completion_mode = coalesce(completion_mode, 'verified_event'),
  verification_event = coalesce(verification_event, 'outfit_analysis'),
  action_href = coalesce(action_href, '/habits'),
  action_label = coalesce(action_label, 'Continue in the app')
where source = 'ai';
