create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null check (role in ('job_seeker', 'recruiter')),
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  recruiter_id uuid not null references public.users (id) on delete cascade,
  title text not null,
  company text not null,
  company_logo_url text,
  location text not null,
  description text not null,
  employment_type text check (employment_type in ('full_time', 'part_time', 'contract', 'internship', 'temporary')),
  experience_level text check (experience_level in ('0_1', '1_3', '3_5')),
  work_mode text check (work_mode in ('remote', 'hybrid', 'onsite')),
  category text check (
    category in (
      'frontend',
      'backend',
      'full_stack',
      'devops',
      'data_science',
      'mobile',
      'product',
      'design',
      'qa',
      'marketing'
    )
  ),
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  salary_min integer,
  salary_max integer,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint jobs_salary_check check (
    salary_min is null
    or salary_max is null
    or salary_min <= salary_max
  )
);

alter table public.jobs add column if not exists company_logo_url text;
alter table public.jobs add column if not exists experience_level text;
alter table public.jobs add column if not exists work_mode text;
alter table public.jobs add column if not exists category text;
alter table public.jobs add column if not exists tags text[] not null default '{}';
alter table public.jobs add column if not exists is_featured boolean not null default false;
alter table public.jobs alter column tags set default '{}';

create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  resume_url text not null,
  extracted_skills text[] not null default '{}',
  experience_years integer,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.generated_resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  resume_data jsonb not null,
  template_name text not null default 'modern',
  resume_url text,
  created_at timestamptz not null default timezone('utc', now())
);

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

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  applicant_id uuid not null references public.users (id) on delete cascade,
  cover_letter text,
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'accepted', 'rejected')),
  created_at timestamptz not null default timezone('utc', now()),
  unique (job_id, applicant_id)
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  user_id uuid not null references public.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (job_id, user_id)
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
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

drop trigger if exists set_jobs_updated_at on public.jobs;

create trigger set_jobs_updated_at
before update on public.jobs
for each row
execute procedure public.set_updated_at();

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

create index if not exists idx_jobs_title_lower on public.jobs (lower(title));
create index if not exists idx_jobs_location_lower on public.jobs (lower(location));
create index if not exists idx_jobs_company_lower on public.jobs (lower(company));
create index if not exists idx_jobs_recruiter_id on public.jobs (recruiter_id);
create index if not exists idx_jobs_employment_type on public.jobs (employment_type);
create index if not exists idx_jobs_experience_level on public.jobs (experience_level);
create index if not exists idx_jobs_work_mode on public.jobs (work_mode);
create index if not exists idx_jobs_category on public.jobs (category);
create index if not exists idx_jobs_is_featured on public.jobs (is_featured);
create index if not exists idx_jobs_tags on public.jobs using gin (tags);
create index if not exists idx_resumes_user_id on public.resumes (user_id);
create index if not exists idx_resumes_created_at on public.resumes (created_at desc);
create index if not exists idx_resumes_extracted_skills on public.resumes using gin (extracted_skills);
create index if not exists idx_generated_resumes_user_id on public.generated_resumes (user_id);
create index if not exists idx_generated_resumes_created_at on public.generated_resumes (created_at desc);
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
create index if not exists idx_applications_job_id on public.applications (job_id);
create index if not exists idx_applications_applicant_id on public.applications (applicant_id);
create index if not exists idx_saved_jobs_job_id on public.saved_jobs (job_id);
create index if not exists idx_saved_jobs_user_id on public.saved_jobs (user_id);
