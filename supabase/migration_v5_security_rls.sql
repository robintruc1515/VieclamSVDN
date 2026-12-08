-- =============================================================================
-- Migration v5 Security RLS: Khóa chặt quyền quản trị theo email Admin
-- =============================================================================

-- 1. Hàm kiểm tra email Admin từ JWT (KHÔNG dùng auth.role() = 'authenticated' chung chung)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = 'robintruc.15@gmail.com';
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- 2. Chính sách công khai áp dụng cho cả khách (anon) và người dùng Google thường (authenticated)
alter policy "jobs_anon_select_approved" on public.jobs to anon, authenticated;
alter policy "jobs_anon_insert_pending" on public.jobs to anon, authenticated;
alter policy "applications_anon_insert" on public.applications to anon, authenticated;
alter policy "subscribers_anon_insert" on public.subscribers to anon, authenticated;

grant execute on function public.increment_job_views(uuid) to anon, authenticated;
grant execute on function public.get_applications_by_phone(text) to anon, authenticated;

-- 3. Khóa toàn bộ quyền quản trị (SELECT toàn bộ, INSERT admin, UPDATE, DELETE) chỉ cho email Admin
alter policy "jobs_admin_select" on public.jobs using ((select public.is_admin()));
alter policy "jobs_admin_insert" on public.jobs with check ((select public.is_admin()));
alter policy "jobs_admin_update" on public.jobs using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "jobs_admin_delete" on public.jobs using ((select public.is_admin()));

alter policy "applications_admin_select" on public.applications using ((select public.is_admin()));
alter policy "applications_admin_insert" on public.applications with check ((select public.is_admin()));
alter policy "applications_admin_update" on public.applications using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "applications_admin_delete" on public.applications using ((select public.is_admin()));

alter policy "subscribers_admin_select" on public.subscribers using ((select public.is_admin()));
alter policy "subscribers_admin_insert" on public.subscribers with check ((select public.is_admin()));
alter policy "subscribers_admin_update" on public.subscribers using ((select public.is_admin())) with check ((select public.is_admin()));
alter policy "subscribers_admin_delete" on public.subscribers using ((select public.is_admin()));

alter policy "Authenticated admin can read job reports" on public.job_reports using ((select public.is_admin()));
alter policy "Authenticated admin can update job reports" on public.job_reports using ((select public.is_admin())) with check ((select public.is_admin()) and status in ('pending', 'resolved'));
alter policy "Authenticated admin can delete job reports" on public.job_reports using ((select public.is_admin()));
