-- Move app cron triggers from Vercel Cron to Supabase (pg_cron + pg_net).
-- Hits the deployed Next.js routes with Bearer CRON_SECRET from Vault.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres;

create or replace function private.invoke_app_cron(endpoint_path text)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  app_url text;
  cron_secret text;
  request_id bigint;
  target_url text;
begin
  if endpoint_path is null or left(endpoint_path, 1) <> '/' then
    raise exception 'endpoint_path must start with /';
  end if;

  select ds.decrypted_secret
    into app_url
  from vault.decrypted_secrets as ds
  where ds.name = 'dailoom_app_url'
  limit 1;

  select ds.decrypted_secret
    into cron_secret
  from vault.decrypted_secrets as ds
  where ds.name = 'dailoom_cron_secret'
  limit 1;

  if app_url is null or btrim(app_url) = '' then
    raise warning 'Vault secret dailoom_app_url is missing; skipping cron call';
    return null;
  end if;

  if cron_secret is null or btrim(cron_secret) = '' then
    raise warning 'Vault secret dailoom_cron_secret is missing; skipping cron call';
    return null;
  end if;

  target_url := rtrim(app_url, '/') || endpoint_path;

  select net.http_post(
    url := target_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || cron_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  )
  into request_id;

  return request_id;
end;
$$;

revoke all on function private.invoke_app_cron(text) from public;
grant execute on function private.invoke_app_cron(text) to postgres;

-- Upsert schedules (same name replaces prior job).
select cron.schedule(
  'dailoom-reminders',
  '*/10 * * * *',
  $$select private.invoke_app_cron('/api/cron/reminders');$$
);

select cron.schedule(
  'dailoom-trends-refresh',
  '0 */6 * * *',
  $$select private.invoke_app_cron('/api/cron/trends-refresh');$$
);
