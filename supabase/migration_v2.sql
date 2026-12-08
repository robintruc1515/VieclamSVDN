-- ============================================================================
-- Migration v2 cho "Việc làm Sinh viên Đà Nẵng" (svdanang.vn)
-- Bổ sung: job_code (SV-xxxx), deadline (mặc định +14 ngày), views_count + RPC
-- An toàn khi chạy nhiều lần (idempotent) trong Supabase SQL Editor.
-- ============================================================================

-- 1. Hàm sinh mã tin ngắn ngẫu nhiên dạng SV-xxxx (không trùng lặp)
create or replace function public.generate_unique_job_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_candidate text;
  v_attempt integer := 0;
begin
  loop
    v_attempt := v_attempt + 1;
    v_candidate := 'SV-' || lpad((1000 + floor(random() * 9000)::int)::text, 4, '0');

    exit when not exists (
      select 1 from public.jobs where job_code = v_candidate
    );

    if v_attempt >= 30 then
      v_candidate := 'SV-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
      exit when not exists (
        select 1 from public.jobs where job_code = v_candidate
      );
    end if;
  end loop;

  return v_candidate;
end;
$$;

-- 2. Thêm các cột mới vào bảng public.jobs
alter table public.jobs
  add column if not exists job_code text,
  add column if not exists deadline date,
  add column if not exists views_count integer not null default 0;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'jobs_views_count_non_negative_chk'
      and conrelid = 'public.jobs'::regclass
  ) then
    alter table public.jobs
      add constraint jobs_views_count_non_negative_chk check (views_count >= 0);
  end if;
end;
$$;

-- 3. Backfill dữ liệu cũ chưa có job_code hoặc deadline
do $$
declare
  r record;
begin
  for r in
    select id
    from public.jobs
    where job_code is null or btrim(job_code) = ''
  loop
    update public.jobs
    set job_code = public.generate_unique_job_code()
    where id = r.id;
  end loop;
end;
$$;

update public.jobs
set deadline = (created_at at time zone 'Asia/Ho_Chi_Minh')::date + 14
where deadline is null;

-- 4. Thiết lập DEFAULT, NOT NULL & Index cho truy vấn lọc/sắp xếp
alter table public.jobs
  alter column job_code set default public.generate_unique_job_code(),
  alter column job_code set not null,
  alter column deadline set default ((now() at time zone 'Asia/Ho_Chi_Minh')::date + 14);

create unique index if not exists jobs_job_code_unique_idx
  on public.jobs (job_code);

create index if not exists jobs_approved_deadline_idx
  on public.jobs (deadline asc, created_at desc)
  where status = 'approved';

-- 5. Trigger đảm bảo khi INSERT luôn có job_code, deadline (+14 ngày) & views_count = 0
create or replace function public.jobs_set_defaults_v2()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.job_code is null or btrim(new.job_code) = '' then
    new.job_code := public.generate_unique_job_code();
  end if;

  if new.deadline is null then
    new.deadline := (coalesce(new.created_at, now()) at time zone 'Asia/Ho_Chi_Minh')::date + 14;
  end if;

  if new.views_count is null or new.views_count < 0 then
    new.views_count := 0;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_jobs_set_defaults_v2 on public.jobs;
create trigger trg_jobs_set_defaults_v2
  before insert on public.jobs
  for each row
  execute function public.jobs_set_defaults_v2();

-- 6. Cập nhật chính sách RLS cho anon insert (không cho giả mạo views_count)
drop policy if exists "jobs_anon_insert_pending" on public.jobs;
create policy "jobs_anon_insert_pending"
  on public.jobs
  for insert
  to anon
  with check (
    status = 'pending'
    and is_verified = false
    and is_vip = false
    and views_count = 0
  );

-- 7. Hàm RPC tăng lượt xem an toàn khi có người mở chi tiết tin tuyển dụng
create or replace function public.increment_job_views(p_job_id uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_views integer;
begin
  update public.jobs
  set views_count = coalesce(views_count, 0) + 1
  where id = p_job_id
    and status = 'approved'
  returning views_count into v_views;

  return v_views;
end;
$$;

revoke all on function public.increment_job_views(uuid) from public;
grant execute on function public.increment_job_views(uuid) to anon, authenticated;
