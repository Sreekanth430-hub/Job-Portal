-- Resume upload + recommendation + resume generator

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

create index if not exists idx_resumes_user_id on public.resumes (user_id);
create index if not exists idx_resumes_created_at on public.resumes (created_at desc);
create index if not exists idx_generated_resumes_user_id on public.generated_resumes (user_id);
create index if not exists idx_generated_resumes_created_at on public.generated_resumes (created_at desc);

-- Optional helper indexes for matching extracted skills and job tags.
create index if not exists idx_resumes_extracted_skills on public.resumes using gin (extracted_skills);
