-- =============================================================================
-- Migration v4: Cơ chế báo cáo tin xấu (job_reports) & tự động gắn cờ ẩn tin
-- =============================================================================

-- 1. Bổ sung cột is_flagged vào bảng jobs
alter table public.jobs
  add column if not exists is_flagged boolean not null default false;

create index if not exists idx_jobs_flagged
  on public.jobs (is_flagged)
  where is_flagged = true;

-- 2. Tạo bảng job_reports lưu phản hồi từ sinh viên / người xem
create table if not exists public.job_reports (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs (id) on delete cascade,
  reason text not null check (
    char_length(trim(reason)) > 0
    and char_length(reason) <= 120
  ),
  note text not null default '' check (char_length(note) <= 1000),
  reporter_contact text not null default '' check (char_length(reporter_contact) <= 120),
  status text not null default 'pending' check (status in ('pending', 'resolved')),
  created_at timestamptz not null default now()
);

create index if not exists idx_job_reports_job_id_pending
  on public.job_reports (job_id)
  where status = 'pending';

create index if not exists idx_job_reports_status_created
  on public.job_reports (status, created_at desc);

-- 3. Trigger tự động gắn cờ & tạm ẩn tin khi đạt >= 3 báo cáo pending
create or replace function public.handle_job_report_threshold()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  pending_count integer;
begin
  select count(*)::integer
  into pending_count
  from public.job_reports
  where job_id = new.job_id
    and status = 'pending';

  if pending_count >= 3 then
    update public.jobs
    set
      is_flagged = true,
      status = case when status = 'approved' then 'pending' else status end
    where id = new.job_id;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_job_reports_auto_flag on public.job_reports;
create trigger trg_job_reports_auto_flag
after insert on public.job_reports
for each row
execute function public.handle_job_report_threshold();

-- 4. Bảo mật RLS cho job_reports
alter table public.job_reports enable row level security;

grant insert on public.job_reports to anon;
grant select, insert, update, delete on public.job_reports to authenticated;

drop policy if exists "Public can submit reports for approved jobs" on public.job_reports;
create policy "Public can submit reports for approved jobs"
on public.job_reports
for insert
to anon, authenticated
with check (
  status = 'pending'
  and exists (
    select 1
    from public.jobs j
    where j.id = job_reports.job_id
      and j.status = 'approved'
  )
);

drop policy if exists "Authenticated admin can read job reports" on public.job_reports;
create policy "Authenticated admin can read job reports"
on public.job_reports
for select
to authenticated
using (true);

drop policy if exists "Authenticated admin can update job reports" on public.job_reports;
create policy "Authenticated admin can update job reports"
on public.job_reports
for update
to authenticated
using (true)
with check (status in ('pending', 'resolved'));

drop policy if exists "Authenticated admin can delete job reports" on public.job_reports;
create policy "Authenticated admin can delete job reports"
on public.job_reports
for delete
to authenticated
using (true);
