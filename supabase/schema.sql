create extension if not exists pgcrypto;

-- Evaluation-MVP note:
-- Phone-based identification and direct session recovery are intentional here.
-- This is designed to reduce demo friction and should not be treated as
-- production-grade authentication.
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  campus text not null,
  grade text not null,
  role text not null default 'student' check (role in ('student', 'organizer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists user_sessions_user_id_idx
  on public.user_sessions (user_id);

create index if not exists user_sessions_expires_at_idx
  on public.user_sessions (expires_at);

-- Optional demo organizer rows can be inserted later for /manage/[clubId] use.
-- Keep role usage minimal: student is the default, organizer exists only for
-- small seeded/demo cases and should not expand into RBAC.

create table if not exists public.student_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  interests text[] not null default '{}'::text[],
  growth_goals text[] not null default '{}'::text[],
  social_preference text,
  time_commitment text,
  orientations text[] not null default '{}'::text[],
  accepts_interview boolean,
  preferred_activity_times text[] not null default '{}'::text[],
  bio text,
  parsed_signals jsonb not null default '{}'::jsonb,
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references public.users(id) on delete set null,
  name text not null,
  slug text not null unique,
  campus text not null,
  category text not null,
  tags text[] not null default '{}'::text[],
  time_commitment text not null
    check (time_commitment in ('low', 'medium', 'high')),
  threshold_level text not null
    check (threshold_level in ('open', 'moderate', 'selective')),
  accepts_interview boolean not null default false,
  activity_times text[] not null default '{}'::text[],
  short_description text not null,
  raw_description text not null,
  ai_summary text,
  suitable_for text[] not null default '{}'::text[],
  not_suitable_for text[] not null default '{}'::text[],
  info_completeness_score int not null default 0
    check (info_completeness_score >= 0 and info_completeness_score <= 100),
  source_count int not null default 0 check (source_count >= 0),
  summary_basis_level text not null default 'raw_only'
    check (summary_basis_level in ('full', 'partial', 'raw_only')),
  last_updated_at timestamptz not null default now(),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clubs_is_active_idx
  on public.clubs (is_active);

create index if not exists clubs_category_idx
  on public.clubs (category);

create index if not exists clubs_campus_idx
  on public.clubs (campus);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint bookmarks_user_id_club_id_key unique (user_id, club_id)
);

create index if not exists bookmarks_user_id_idx
  on public.bookmarks (user_id);

create index if not exists bookmarks_club_id_idx
  on public.bookmarks (club_id);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  club_id uuid not null references public.clubs(id) on delete cascade,
  status text not null
    check (status in ('applied', 'interviewing', 'accepted', 'rejected')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint applications_user_id_club_id_key unique (user_id, club_id)
);

create index if not exists applications_user_id_idx
  on public.applications (user_id);

create index if not exists applications_club_id_idx
  on public.applications (club_id);

create table if not exists public.recommendation_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  profile_snapshot jsonb not null,
  results_snapshot jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists recommendation_runs_user_id_created_at_idx
  on public.recommendation_runs (user_id, created_at desc);
