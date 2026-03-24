-- Job seeker to job seeker real-time messaging

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user1_id uuid not null references public.users (id) on delete cascade,
  user2_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  constraint conversations_user_distinct check (user1_id <> user2_id),
  constraint conversations_ordered_pair check (user1_id < user2_id),
  unique (user1_id, user2_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id uuid not null references public.users (id) on delete cascade,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_conversations_user1_id on public.conversations (user1_id);
create index if not exists idx_conversations_user2_id on public.conversations (user2_id);
create index if not exists idx_conversations_created_at on public.conversations (created_at desc);
create index if not exists idx_messages_conversation_id on public.messages (conversation_id);
create index if not exists idx_messages_sender_id on public.messages (sender_id);
create index if not exists idx_messages_created_at on public.messages (created_at desc);
create index if not exists idx_messages_conversation_created_at on public.messages (conversation_id, created_at desc);
create index if not exists idx_messages_unread on public.messages (conversation_id) where is_read = false;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'messages'
  ) then
    execute 'alter publication supabase_realtime add table public.messages';
  end if;
end;
$$;

create or replace function public.ensure_job_seeker_conversation()
returns trigger
language plpgsql
as $$
declare
  first_role text;
  second_role text;
begin
  select role into first_role from public.users where id = new.user1_id;
  select role into second_role from public.users where id = new.user2_id;

  if first_role is distinct from 'job_seeker' or second_role is distinct from 'job_seeker' then
    raise exception 'Only users with role job_seeker can be in a conversation';
  end if;

  return new;
end;
$$;

create or replace function public.ensure_message_sender_participation()
returns trigger
language plpgsql
as $$
declare
  conversation_row public.conversations;
  sender_role text;
begin
  select * into conversation_row from public.conversations where id = new.conversation_id;

  if not found then
    raise exception 'Conversation not found';
  end if;

  if new.sender_id <> conversation_row.user1_id and new.sender_id <> conversation_row.user2_id then
    raise exception 'Sender must belong to the conversation';
  end if;

  select role into sender_role from public.users where id = new.sender_id;

  if sender_role is distinct from 'job_seeker' then
    raise exception 'Only users with role job_seeker can send messages';
  end if;

  return new;
end;
$$;

drop trigger if exists ensure_job_seeker_conversation_trigger on public.conversations;

create trigger ensure_job_seeker_conversation_trigger
before insert or update on public.conversations
for each row
execute procedure public.ensure_job_seeker_conversation();

drop trigger if exists ensure_message_sender_participation_trigger on public.messages;

create trigger ensure_message_sender_participation_trigger
before insert or update on public.messages
for each row
execute procedure public.ensure_message_sender_participation();
