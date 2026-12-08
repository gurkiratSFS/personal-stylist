-- One-time: store app URL + CRON_SECRET in Vault (do not commit real secrets).
-- Run in SQL Editor after deploying the cron migration.
-- Values must match Vercel env CRON_SECRET and the live app origin.

-- App origin (no trailing slash required)
select vault.create_secret(
  'https://personalstylist-beep.vercel.app',
  'dailoom_app_url',
  'DAILOOM production app URL for Supabase cron HTTP jobs'
);

-- Same value as CRON_SECRET on Vercel / .env (min 16 chars)
select vault.create_secret(
  'REPLACE_WITH_CRON_SECRET',
  'dailoom_cron_secret',
  'Bearer token for /api/cron/* routes'
);

-- If secrets already exist, update instead:
-- select vault.update_secret(
--   (select id from vault.secrets where name = 'dailoom_app_url'),
--   'https://personalstylist-beep.vercel.app'
-- );
-- select vault.update_secret(
--   (select id from vault.secrets where name = 'dailoom_cron_secret'),
--   'YOUR_CRON_SECRET'
-- );

-- Smoke test (optional):
-- select private.invoke_app_cron('/api/cron/reminders');
-- select private.invoke_app_cron('/api/cron/trends-refresh');
