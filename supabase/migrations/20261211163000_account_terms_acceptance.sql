-- Account-level Terms / Privacy acceptance (replaces per-upload consent UI).
alter table public.profiles
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists terms_version text;

-- Existing accounts are treated as already accepted (no extra consent prompts).
update public.profiles
set
  terms_accepted_at = coalesce(terms_accepted_at, created_at),
  terms_version = coalesce(terms_version, '2026-12-11')
where terms_accepted_at is null;

comment on column public.profiles.terms_accepted_at is
  'When the user agreed to Terms and Privacy (signup). Audit only — uploads do not re-fetch this.';
comment on column public.profiles.terms_version is
  'Terms/Privacy document version accepted at signup.';
