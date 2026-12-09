-- Phase 10: AI Assistant chat + feedback + private attachments

create table public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'New chat',
  pinned_at timestamptz,
  last_message_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint chat_conversations_title_check
    check (char_length(trim(title)) > 0 and char_length(title) <= 120)
);

create index chat_conversations_user_last_message_idx
  on public.chat_conversations (user_id, last_message_at desc);

create index chat_conversations_user_pinned_idx
  on public.chat_conversations (user_id, pinned_at desc nulls last);

create trigger chat_conversations_set_updated_at
before update on public.chat_conversations
for each row
execute function public.set_updated_at();

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null,
  content text not null default '',
  attachments jsonb not null default '[]'::jsonb,
  tool_calls jsonb not null default '[]'::jsonb,
  tool_results jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint chat_messages_role_check
    check (role in ('user', 'assistant', 'system', 'tool'))
);

create index chat_messages_conversation_created_idx
  on public.chat_messages (conversation_id, created_at asc);

create index chat_messages_user_id_idx
  on public.chat_messages (user_id);

create table public.user_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  message_id uuid not null references public.chat_messages (id) on delete cascade,
  rating text not null,
  comment text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint user_feedback_rating_check
    check (rating in ('up', 'down')),
  constraint user_feedback_user_message_unique
    unique (user_id, message_id)
);

create index user_feedback_message_id_idx
  on public.user_feedback (message_id);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.user_feedback enable row level security;

create policy chat_conversations_select_own
on public.chat_conversations for select to authenticated
using (auth.uid() = user_id);

create policy chat_conversations_insert_own
on public.chat_conversations for insert to authenticated
with check (auth.uid() = user_id);

create policy chat_conversations_update_own
on public.chat_conversations for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy chat_conversations_delete_own
on public.chat_conversations for delete to authenticated
using (auth.uid() = user_id);

create policy chat_messages_select_own
on public.chat_messages for select to authenticated
using (auth.uid() = user_id);

create policy chat_messages_insert_own
on public.chat_messages for insert to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.chat_conversations c
    where c.id = conversation_id
      and c.user_id = auth.uid()
  )
);

create policy chat_messages_update_own
on public.chat_messages for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy chat_messages_delete_own
on public.chat_messages for delete to authenticated
using (auth.uid() = user_id);

create policy user_feedback_select_own
on public.user_feedback for select to authenticated
using (auth.uid() = user_id);

create policy user_feedback_insert_own
on public.user_feedback for insert to authenticated
with check (
  auth.uid() = user_id
  and exists (
    select 1
    from public.chat_messages m
    where m.id = message_id
      and m.user_id = auth.uid()
  )
);

create policy user_feedback_update_own
on public.user_feedback for update to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy user_feedback_delete_own
on public.user_feedback for delete to authenticated
using (auth.uid() = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'chat-attachments',
  'chat-attachments',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "chat_attachments_storage_select_own"
on storage.objects for select to authenticated
using (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "chat_attachments_storage_insert_own"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "chat_attachments_storage_update_own"
on storage.objects for update to authenticated
using (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);

create policy "chat_attachments_storage_delete_own"
on storage.objects for delete to authenticated
using (
  bucket_id = 'chat-attachments'
  and (storage.foldername(name))[1] = auth.uid()::text
);
