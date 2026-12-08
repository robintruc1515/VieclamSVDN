-- ============================================================================
-- Schema & RLS cho website "Việc làm Sinh viên Đà Nẵng"
-- Chạy file này trong Supabase SQL Editor hoặc qua Supabase MCP migration.
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. BẢNG JOBS (Tin tuyển dụng)
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company_name text not null,
  company_logo text,
  category text not null check (
    category in (
      'Part-time',
      'Thực tập sinh',
      'Việc làm online',
      'Gia sư',
      'CTV Marketing',
      'Bán hàng'
    )
  ),
  district text not null check (
    district in (
      'Hải Châu',
      'Thanh Khê',
      'Sơn Trà',
      'Ngũ Hành Sơn',
      'Liên Chiểu',
      'Cẩm Lệ',
      'Hòa Vang'
    )
  ),
  near_university text not null default 'Khác' check (
    near_university in (
      'ĐH Bách Khoa',
      'ĐH Kinh Tế',
      'ĐH Duy Tân',
      'ĐH Sư Phạm',
      'ĐH FPT',
      'ĐH Ngoại Ngữ',
      'Khác'
    )
  ),
  salary_text text not null,
  shifts text[] not null default '{}',
  address text not null,
  description text not null,
  requirements text not null default '',
  zalo_phone text not null,
  is_verified boolean not null default false,
  is_vip boolean not null default false,
  status text not null default 'pending' check (
    status in ('pending', 'approved', 'closed')
  ),
  created_at timestamptz not null default now()
);

-- 2. BẢNG APPLICATIONS (Hồ sơ ứng tuyển nhanh)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  student_name text not null,
  student_phone text not null,
  university text not null,
  available_time text not null,
  created_at timestamptz not null default now()
);

-- 3. BẢNG SUBSCRIBERS (Email nhận việc làm mới)
create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 4. INDEXES TỐI ƯU HIỆU NĂNG TRUY VẤN & CASCADE
create index if not exists jobs_approved_feed_idx
  on public.jobs (is_vip desc, created_at desc)
  where status = 'approved';

create index if not exists jobs_approved_district_idx
  on public.jobs (district)
  where status = 'approved';

create index if not exists jobs_approved_category_idx
  on public.jobs (category)
  where status = 'approved';

create index if not exists jobs_approved_university_idx
  on public.jobs (near_university)
  where status = 'approved';

create index if not exists applications_job_id_idx
  on public.applications (job_id);

-- 5. CẤP QUYỀN TRUY CẬP DATA API CHO ANON & AUTHENTICATED
grant usage on schema public to anon, authenticated;

grant select, insert on table public.jobs to anon;
grant insert on table public.applications to anon;
grant insert on table public.subscribers to anon;

grant select, insert, update, delete
  on table public.jobs, public.applications, public.subscribers
  to authenticated;

-- 6. BẬT ROW LEVEL SECURITY (RLS)
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.subscribers enable row level security;

-- 7. CHÍNH SÁCH RLS CHO BẢNG JOBS
drop policy if exists "jobs_anon_select_approved" on public.jobs;
create policy "jobs_anon_select_approved"
  on public.jobs
  for select
  to anon
  using (status = 'approved');

drop policy if exists "jobs_anon_insert_pending" on public.jobs;
create policy "jobs_anon_insert_pending"
  on public.jobs
  for insert
  to anon
  with check (
    status = 'pending'
    and is_verified = false
    and is_vip = false
  );

drop policy if exists "jobs_admin_select" on public.jobs;
create policy "jobs_admin_select"
  on public.jobs
  for select
  to authenticated
  using (true);

drop policy if exists "jobs_admin_insert" on public.jobs;
create policy "jobs_admin_insert"
  on public.jobs
  for insert
  to authenticated
  with check (true);

drop policy if exists "jobs_admin_update" on public.jobs;
create policy "jobs_admin_update"
  on public.jobs
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "jobs_admin_delete" on public.jobs;
create policy "jobs_admin_delete"
  on public.jobs
  for delete
  to authenticated
  using (true);

-- 8. CHÍNH SÁCH RLS CHO BẢNG APPLICATIONS
drop policy if exists "applications_anon_insert" on public.applications;
create policy "applications_anon_insert"
  on public.applications
  for insert
  to anon
  with check (
    exists (
      select 1
      from public.jobs j
      where j.id = job_id
        and j.status = 'approved'
    )
  );

drop policy if exists "applications_admin_select" on public.applications;
create policy "applications_admin_select"
  on public.applications
  for select
  to authenticated
  using (true);

drop policy if exists "applications_admin_insert" on public.applications;
create policy "applications_admin_insert"
  on public.applications
  for insert
  to authenticated
  with check (true);

drop policy if exists "applications_admin_update" on public.applications;
create policy "applications_admin_update"
  on public.applications
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "applications_admin_delete" on public.applications;
create policy "applications_admin_delete"
  on public.applications
  for delete
  to authenticated
  using (true);

-- 9. CHÍNH SÁCH RLS CHO BẢNG SUBSCRIBERS
drop policy if exists "subscribers_anon_insert" on public.subscribers;
create policy "subscribers_anon_insert"
  on public.subscribers
  for insert
  to anon
  with check (
    length(trim(email)) > 3
    and position('@' in email) > 1
  );

drop policy if exists "subscribers_admin_select" on public.subscribers;
create policy "subscribers_admin_select"
  on public.subscribers
  for select
  to authenticated
  using (true);

drop policy if exists "subscribers_admin_insert" on public.subscribers;
create policy "subscribers_admin_insert"
  on public.subscribers
  for insert
  to authenticated
  with check (true);

drop policy if exists "subscribers_admin_update" on public.subscribers;
create policy "subscribers_admin_update"
  on public.subscribers
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "subscribers_admin_delete" on public.subscribers;
create policy "subscribers_admin_delete"
  on public.subscribers
  for delete
  to authenticated
  using (true);

-- 10. DỮ LIỆU MẪU: 8 TIN TUYỂN DỤNG THẬT TẠI ĐÀ NẴNG (STATUS = 'approved')
insert into public.jobs (
  title,
  company_name,
  company_logo,
  category,
  district,
  near_university,
  salary_text,
  shifts,
  address,
  description,
  requirements,
  zalo_phone,
  is_verified,
  is_vip,
  status,
  created_at
)
select
  seed.title,
  seed.company_name,
  seed.company_logo,
  seed.category,
  seed.district,
  seed.near_university,
  seed.salary_text,
  seed.shifts,
  seed.address,
  seed.description,
  seed.requirements,
  seed.zalo_phone,
  seed.is_verified,
  seed.is_vip,
  'approved',
  seed.created_at
from (
  values
    (
      'Nhân viên CSKH Part-time',
      'Tiki Trading',
      'tiki',
      'Part-time',
      'Hải Châu',
      'ĐH Duy Tân',
      '24.000 - 28.000đ/giờ',
      array['Ca sáng', 'Ca chiều', 'Ca tối', 'Xoay ca/Linh hoạt']::text[],
      'Tầng 6 Tòa nhà Bạch Đằng Complex, Quận Hải Châu, Đà Nẵng',
      E'Tiếp nhận và phản hồi tin nhắn của khách hàng qua hệ thống Livechat liên quan đến tình trạng đơn hàng, đổi trả sản phẩm.\nGhi nhận thông tin phản ánh lên phần mềm CRM theo mẫu hướng dẫn sẵn có.\nPhối hợp cùng bộ phận vận chuyển khu vực Đà Nẵng kiểm tra tiến độ giao nhận.',
      E'Sinh viên các trường Đại học, Cao đẳng tại Đà Nẵng; gõ phím nhanh, diễn đạt tiếng Việt lịch sự, rõ ràng.\nCó laptop cá nhân (sau 2 tuần đào tạo có thể đăng ký ca làm online).\nKiên nhẫn, thái độ cầu thị khi hỗ trợ khách hàng.',
      '0905128345',
      true,
      true,
      now() - interval '2 hours'
    ),
    (
      'Nhân viên bán hàng ca tối',
      'Circle K Việt Nam',
      'circlek',
      'Bán hàng',
      'Ngũ Hành Sơn',
      'ĐH Kinh Tế',
      '22.000 - 25.000đ/giờ',
      array['Ca chiều', 'Ca tối', 'Xoay ca/Linh hoạt', 'Thời vụ/Sự kiện']::text[],
      '58 Châu Thị Vĩnh Tế, P. Mỹ An, Quận Ngũ Hành Sơn, Đà Nẵng',
      E'Thanh toán hóa đơn tại quầy POS bằng tiền mặt, thẻ và mã QR cho khách hàng.\nChế biến các món ăn nhanh đơn giản theo quy chuẩn cửa hàng và châm hàng hóa lên kệ mát.\nGiữ gìn không gian cửa hàng sạch sẽ, ngăn nắp trong ca trực.',
      E'Nam/Nữ sinh viên từ 18 tuổi trở lên, trung thực, nhanh nhẹn, giao tiếp thân thiện.\nKhông yêu cầu kinh nghiệm — được Cửa hàng trưởng hướng dẫn trực tiếp trong 3 ca đầu.\nCó thể làm tối thiểu 4 ca/tuần.',
      '0935672891',
      true,
      true,
      now() - interval '3 hours'
    ),
    (
      'Thực tập sinh Khách hàng cá nhân',
      'Ngân hàng ACB',
      'acb',
      'Thực tập sinh',
      'Hải Châu',
      'ĐH Kinh Tế',
      'Hỗ trợ 3 - 4.5 triệu',
      array['Ca sáng', 'Ca chiều', 'Xoay ca/Linh hoạt']::text[],
      '218 Bạch Đằng, P. Phước Ninh, Quận Hải Châu, Đà Nẵng',
      E'Hỗ trợ chuyên viên Quan hệ khách hàng chuẩn bị hồ sơ mở tài khoản, thẻ tín dụng và hồ sơ tín dụng cá nhân.\nHướng dẫn khách hàng trải nghiệm ngân hàng số ACB ONE tại sảnh giao dịch.\nTham gia chương trình đào tạo nghiệp vụ Ngân hàng thực tế kéo dài 8 tuần.',
      E'Sinh viên năm 3, năm 4 chuyên ngành Tài chính - Ngân hàng, Quản trị Kinh doanh, Kế toán, Kinh tế.\nTác phong lịch sự, giao tiếp tự tin, ham học hỏi.\nCam kết tham gia tối thiểu 2 tháng thực tập.',
      '0914238901',
      true,
      true,
      now() - interval '5 hours'
    ),
    (
      'Thực tập sinh Lập trình Web Frontend',
      'FPT Software Đà Nẵng',
      'fpt',
      'Thực tập sinh',
      'Ngũ Hành Sơn',
      'ĐH FPT',
      'Hỗ trợ 3.5 - 6 triệu',
      array['Ca sáng', 'Ca chiều', 'Xoay ca/Linh hoạt']::text[],
      'Tòa nhà FPT Complex, Đường Nam Kỳ Khởi Nghĩa, Quận Ngũ Hành Sơn, Đà Nẵng',
      E'Tham gia khóa On-Job-Training (OJT) phát triển giao diện ứng dụng web doanh nghiệp với React, TypeScript và Tailwind CSS.\nViết unit test cơ bản, review code trên GitLab dưới sự hướng dẫn 1-1 của Mentor Senior.\nThực hành quy trình phát triển phần mềm Agile/Scrum chuẩn quốc tế.',
      E'Sinh viên năm 3, năm 4 ngành CNTT, Kỹ thuật Phần mềm (ĐH Bách Khoa, ĐH FPT, VKU, ĐH Duy Tân).\nNắm vững nền tảng HTML/CSS, JavaScript/TypeScript và React cơ bản.\nĐọc hiểu tài liệu kỹ thuật tiếng Anh tốt.',
      '0932198745',
      true,
      false,
      now() - interval '12 hours'
    ),
    (
      'CTV Content TikTok & Trực Fanpage (Online)',
      'DanaMedia Creative',
      'danamedia',
      'CTV Marketing',
      'Sơn Trà',
      'ĐH Ngoại Ngữ',
      '3 - 4.5 triệu/tháng',
      array['Ca sáng', 'Ca tối', 'Xoay ca/Linh hoạt', 'Thời vụ/Sự kiện']::text[],
      '112 Phạm Văn Đồng, P. An Hải Bắc, Quận Sơn Trà, Đà Nẵng',
      E'Lên kịch bản ngắn 30 - 45 giây review địa điểm ăn uống, du lịch Đà Nẵng và biên tập bằng CapCut.\nViết bài đăng Fanpage hàng tuần và giải đáp bình luận, tin nhắn khách hàng theo bộ câu trả lời mẫu.\nTheo dõi tương tác bài đăng và đề xuất chủ đề bắt trend sinh viên.',
      E'Yêu thích mạng xã hội (TikTok, Facebook), biết dùng CapCut và Canva cơ bản.\nKhả năng viết lách tự nhiên, gần gũi với giới trẻ.\nƯu tiên sinh viên ngành Marketing, Truyền thông, Ngoại ngữ.',
      '0944812670',
      false,
      false,
      now() - interval '1 day'
    ),
    (
      'Gia sư Toán & Tiếng Anh Cấp 2 (1 kèm 1)',
      'Trung tâm Gia sư Sông Hàn',
      'songhan',
      'Gia sư',
      'Liên Chiểu',
      'ĐH Sư Phạm',
      '140.000 - 160.000đ/buổi',
      array['Ca tối', 'Xoay ca/Linh hoạt']::text[],
      'K412 Tôn Đức Thắng, P. Hòa Minh, Quận Liên Chiểu, Đà Nẵng',
      E'Kèm 1 học sinh lớp 8 ôn tập kiến thức trọng tâm trên lớp và luyện kỹ năng giải bài tập.\nSoạn đề kiểm tra ngắn 15 phút đầu tuần để theo dõi tiến độ của học sinh.\nTrao đổi ngắn với phụ huynh về tình hình học tập cuối mỗi tháng.',
      E'Sinh viên ĐH Sư Phạm, ĐH Bách Khoa hoặc ĐH Ngoại Ngữ có điểm thi THPT >= 8.0 môn giảng dạy.\nKiên nhẫn, truyền đạt dễ hiểu, đúng giờ.\nCam kết miễn phí nhận lớp 100%, không thu phí sinh viên.',
      '0919543210',
      true,
      false,
      now() - interval '1 day 6 hours'
    ),
    (
      'Pha chế Trà sữa & Thu ngân Hòa Khánh',
      'Gong Cha Hòa Khánh',
      'gongcha',
      'Part-time',
      'Liên Chiểu',
      'ĐH Bách Khoa',
      '22.000 - 26.000đ/giờ',
      array['Ca sáng', 'Ca chiều', 'Ca tối', 'Xoay ca/Linh hoạt']::text[],
      '68 Ngô Sĩ Liên, P. Hòa Khánh Bắc, Quận Liên Chiểu, Đà Nẵng',
      E'Tư vấn menu đồ uống, nhận order tại quầy thu ngân và qua ứng dụng giao đồ ăn.\nỦ trà, nấu trân châu và pha chế theo công thức định lượng chuẩn.\nVệ sinh quầy pha chế gọn gàng khi giao ca.',
      E'Ưu tiên sinh viên khu vực Hòa Khánh (ĐH Bách Khoa, ĐH Sư Phạm) để thuận tiện đi về.\nNhanh nhẹn, sạch sẽ, làm việc nhóm vui vẻ.\nKhông yêu cầu kinh nghiệm pha chế trước đó.',
      '0905776234',
      false,
      false,
      now() - interval '2 days'
    ),
    (
      'CTV Nhập liệu & Kiểm duyệt Nội dung Online',
      'Viettel Commerce Đà Nẵng',
      'viettel',
      'Việc làm online',
      'Thanh Khê',
      'ĐH Duy Tân',
      '22.000 - 26.000đ/giờ',
      array['Ca sáng', 'Ca chiều', 'Ca tối', 'Xoay ca/Linh hoạt']::text[],
      '325 Điện Biên Phủ, P. Hòa Khê, Quận Thanh Khê, Đà Nẵng',
      E'Chuẩn hóa thông tin mô tả sản phẩm, gắn nhãn danh mục và kiểm tra chính tả dữ liệu trên hệ thống thương mại điện tử.\nĐánh dấu các nội dung/hình ảnh vi phạm tiêu chuẩn cộng đồng theo bộ quy tắc có sẵn.\nBáo cáo tiến độ sản lượng cuối mỗi ca trên dashboard trực tuyến.',
      E'Có laptop cá nhân và kết nối Internet ổn định.\nCẩn thận, tỉ mỉ, thao tác văn phòng nhanh nhạy.\nLàm việc online tại nhà hoặc KTX sau 1 buổi hướng dẫn quy trình.',
      '0905443812',
      true,
      false,
      now() - interval '2 days 8 hours'
    )
) as seed (
  title,
  company_name,
  company_logo,
  category,
  district,
  near_university,
  salary_text,
  shifts,
  address,
  description,
  requirements,
  zalo_phone,
  is_verified,
  is_vip,
  created_at
)
where not exists (select 1 from public.jobs limit 1);
