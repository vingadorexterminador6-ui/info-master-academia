-- INFO MASTER: align academic model with the published product specification.
-- This migration is additive; existing student history is preserved.
alter table public.profiles add column if not exists current_level text not null default 'Inicial'
  check (current_level in ('Inicial','Médio','Profissional'));

alter table public.courses_modules_lessons
  add column if not exists level text not null default 'Inicial',
  add column if not exists module_order integer not null default 0,
  add column if not exists lesson_order integer not null default 0,
  add column if not exists theory_content text not null default '',
  add column if not exists video_source text,
  add column if not exists video_author text,
  add column if not exists video_verified_at timestamptz,
  add column if not exists video_status text not null default 'pending_review'
    check (video_status in ('available','unavailable','pending_review')),
  add column if not exists is_mandatory boolean not null default true,
  add column if not exists min_passing_score numeric(5,2) not null default 70
    check (min_passing_score between 0 and 100),
  add column if not exists scheduled_publish_date timestamptz,
  add column if not exists is_published boolean not null default false;

alter table public.lesson_assessments
  add column if not exists practical_criteria jsonb not null default '[]'::jsonb,
  add column if not exists recovery_content text not null default '';

alter table public.student_progress
  add column if not exists video_watched_percent numeric(5,2) not null default 0
    check (video_watched_percent between 0 and 100),
  add column if not exists exercises_completed_count integer not null default 0,
  add column if not exists status text not null default 'locked'
    check (status in ('locked','in_progress','failed_recovery','completed')),
  add column if not exists finalised_at timestamptz;

alter table public.subscriptions
  add column if not exists level text not null default 'Inicial',
  add column if not exists payment_method text,
  add column if not exists transaction_ref text;

alter table public.certificates
  add column if not exists level text not null default 'Inicial',
  add column if not exists final_average_score numeric(5,2),
  add column if not exists skills jsonb not null default '[]'::jsonb;

alter table public.video_recommendations_queue
  add column if not exists author text,
  add column if not exists platform text,
  add column if not exists original_url text,
  add column if not exists captions_available boolean not null default false,
  add column if not exists verified_at timestamptz;

create index if not exists lessons_level_schedule_idx
  on public.courses_modules_lessons(level, scheduled_publish_date);
create index if not exists progress_student_status_idx
  on public.student_progress(student_id, status);
create index if not exists video_queue_status_idx
  on public.video_recommendations_queue(status);

-- Admin checks are evaluated in PostgreSQL, never trusted from browser state.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create policy "Admins manage profiles" on public.profiles
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage courses" on public.courses
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage lessons" on public.courses_modules_lessons
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage assessments" on public.lesson_assessments
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage progress" on public.student_progress
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage subscriptions" on public.subscriptions
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage certificates" on public.certificates
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage video queue" on public.video_recommendations_queue
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Note: payment confirmation, academic completion and certificate issuance must
-- remain server-side operations (Edge Functions / trusted database functions).
-- No browser role, payment callback or progress flag is trusted as proof of merit.
