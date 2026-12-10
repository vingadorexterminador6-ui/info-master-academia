-- INFO MASTER: initial academic and subscription schema.
-- Apply through the Supabase SQL editor or Supabase CLI after creating a project.
create extension if not exists pgcrypto;

create type public.app_role as enum ('student', 'admin');
create type public.subscription_status as enum ('pending', 'active', 'expired', 'cancelled');
create type public.payment_provider as enum ('mpesa', 'emola', 'manual');
create type public.lesson_content_type as enum ('text', 'video', 'mixed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default '',
  level text not null default 'Iniciante',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.courses_modules_lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  parent_id uuid references public.courses_modules_lessons(id) on delete cascade,
  item_type text not null check (item_type in ('module','lesson')),
  title text not null,
  content text not null default '',
  content_type public.lesson_content_type not null default 'text',
  video_url text,
  video_required boolean not null default false,
  sequence integer not null default 0,
  scheduled_at timestamptz,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.lesson_assessments (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.courses_modules_lessons(id) on delete cascade,
  title text not null,
  pass_mark numeric(5,2) not null default 70 check (pass_mark between 0 and 100),
  questions jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.courses_modules_lessons(id) on delete cascade,
  theory_completed boolean not null default false,
  video_completed boolean not null default false,
  exercises_completed boolean not null default false,
  assessment_score numeric(5,2),
  assessment_passed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique(student_id, lesson_id)
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  provider public.payment_provider not null,
  plan_code text not null check (plan_code in ('weekly','monthly')),
  amount_mzn numeric(12,2) not null check (amount_mzn > 0),
  status public.subscription_status not null default 'pending',
  provider_reference text,
  starts_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  verification_code text not null unique default encode(gen_random_bytes(12), 'hex'),
  issued_at timestamptz not null default now(),
  unique(student_id, course_id)
);

create table public.video_recommendations_queue (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.courses_modules_lessons(id) on delete cascade,
  source text not null,
  video_url text not null,
  title text not null,
  transcript text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','unavailable')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index on public.courses_modules_lessons(course_id, sequence);
create index on public.student_progress(student_id, lesson_id);
create index on public.subscriptions(student_id, status, expires_at);
create index on public.certificates(verification_code);

alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.courses_modules_lessons enable row level security;
alter table public.lesson_assessments enable row level security;
alter table public.student_progress enable row level security;
alter table public.subscriptions enable row level security;
alter table public.certificates enable row level security;
alter table public.video_recommendations_queue enable row level security;

create policy "Profiles: read own profile" on public.profiles
for select to authenticated using (auth.uid() = id);
create policy "Profiles: update own profile" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Published courses are visible" on public.courses
for select to anon, authenticated using (published = true);
create policy "Published learning content is visible" on public.courses_modules_lessons
for select to anon, authenticated using (published = true);
create policy "Students read own progress" on public.student_progress
for select to authenticated using (auth.uid() = student_id);
create policy "Students create own progress" on public.student_progress
for insert to authenticated with check (auth.uid() = student_id);
create policy "Students update own progress" on public.student_progress
for update to authenticated using (auth.uid() = student_id) with check (auth.uid() = student_id);
create policy "Students read own subscriptions" on public.subscriptions
for select to authenticated using (auth.uid() = student_id);
create policy "Students read own certificates" on public.certificates
for select to authenticated using (auth.uid() = student_id);

-- IMPORTANT:
-- Do not allow clients to mark payments as paid or issue certificates directly.
-- Payment verification, progression validation, and certificate issuance must run
-- in trusted Edge Functions using service-role secrets, never in browser code.
-- Admin policies and profile provisioning trigger are added with the admin module.