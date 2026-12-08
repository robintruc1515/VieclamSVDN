-- ============================================================================
-- Migration v3 cho "Việc làm Sinh viên Đà Nẵng" (svdanang.vn)
-- Bổ sung:
--   1. jobs.screening_questions (jsonb, tối đa 3 câu hỏi Có/Không)
--   2. applications.screening_answers (jsonb) & applications.status
--   3. RPC bảo mật get_applications_by_phone(p_phone) (SECURITY DEFINER)
-- An toàn khi chạy nhiều lần (idempotent) trong Supabase SQL Editor.
-- ============================================================================

-- 1. Bảng public.jobs: thêm cột screening_questions
alter table public.jobs
  add column if not exists screening_questions jsonb not null default '[]'::jsonb;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'jobs_screening_questions_array_chk'
      and conrelid = 'public.jobs'::regclass
  ) then
    alter table public.jobs
      add constraint jobs_screening_questions_array_chk
      check (
        jsonb_typeof(screening_questions) = 'array'
        and jsonb_array_length(screening_questions) <= 3
      );
  end if;
end;
$$;

-- 2. Bảng public.applications: thêm screening_answers & status
alter table public.applications
  add column if not exists screening_answers jsonb not null default '{}'::jsonb,
  add column if not exists status text not null default 'sent';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'applications_screening_answers_object_chk'
      and conrelid = 'public.applications'::regclass
  ) then
    alter table public.applications
      add constraint applications_screening_answers_object_chk
      check (jsonb_typeof(screening_answers) = 'object');
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'applications_status_valid_chk'
      and conrelid = 'public.applications'::regclass
  ) then
    alter table public.applications
      add constraint applications_status_valid_chk
      check (status in ('sent', 'viewed', 'contacted', 'closed'));
  end if;
end;
$$;

-- Index tối ưu tra cứu theo SĐT đã chuẩn hóa (bỏ khoảng trắng)
create index if not exists applications_phone_normalized_idx
  on public.applications (regexp_replace(student_phone, '\s+', '', 'g'), created_at desc);

-- 3. Bảo mật bảng applications: tuyệt đối KHÔNG cho anon SELECT trực tiếp
revoke select on table public.applications from anon;
drop policy if exists "applications_anon_select" on public.applications;

drop policy if exists "applications_anon_insert" on public.applications;
create policy "applications_anon_insert"
  on public.applications
  for insert
  to anon
  with check (
    status = 'sent'
    and exists (
      select 1
      from public.jobs j
      where j.id = job_id
        and j.status = 'approved'
    )
  );

-- 4. Hàm RPC bảo mật cho sinh viên tra cứu trạng thái đơn bằng chính SĐT của mình
create or replace function public.get_applications_by_phone(p_phone text)
returns table (
  id uuid,
  job_id uuid,
  job_title text,
  company_name text,
  status text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text := regexp_replace(coalesce(p_phone, ''), '\s+', '', 'g');
begin
  if length(v_phone) < 9 then
    return;
  end if;

  return query
  select
    a.id,
    a.job_id,
    j.title as job_title,
    j.company_name,
    a.status,
    a.created_at
  from public.applications a
  inner join public.jobs j on j.id = a.job_id
  where regexp_replace(a.student_phone, '\s+', '', 'g') = v_phone
  order by a.created_at desc;
end;
$$;

revoke all on function public.get_applications_by_phone(text) from public;
grant execute on function public.get_applications_by_phone(text) to anon, authenticated;
