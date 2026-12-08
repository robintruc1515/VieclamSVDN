import {
  formatDeadlineDate,
  formatJobCode,
  formatVnDateLabel,
  getTodayVnDateString,
  getVnDateString,
  type ApplicationStatus,
  type DbJobRow,
} from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

export interface AdminApplicationRow {
  id: string;
  job_id: string;
  student_name: string;
  student_phone: string;
  university: string;
  available_time: string;
  screening_answers?: Record<string, string> | null;
  status?: ApplicationStatus | null;
  created_at: string;
}

export interface AdminJobReportRow {
  id: string;
  job_id: string;
  reason: string;
  note: string;
  reporter_contact: string;
  status: "pending" | "resolved";
  created_at: string;
}

export function toFacebookDistrictHashtag(district: string): string {
  const withoutAccents = district
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");

  return withoutAccents
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join("");
}

export function buildFacebookPostText(
  job: DbJobRow,
  origin: string = getSiteUrl()
): string {
  const verifiedBadge = job.is_verified ? " ✅ Đã xác thực" : "";
  const shiftsText =
    Array.isArray(job.shifts) && job.shifts.length > 0
      ? job.shifts.join(", ")
      : "Xoay ca / Linh hoạt";
  const nearUniNote =
    job.near_university && job.near_university !== "Khác"
      ? ` (Gần ${job.near_university})`
      : "";
  const districtHashtag = toFacebookDistrictHashtag(job.district);
  const cleanOrigin = (origin || getSiteUrl()).replace(/\/+$/, "");
  const jobCode = formatJobCode(job.job_code, job.id);
  const deadlineLabel = formatDeadlineDate(job.deadline);

  const lines = [
    `🔥 [TUYỂN DỤNG - ${job.district}] ${job.title} (${jobCode})`,
    `🏪 Đơn vị: ${job.company_name}${verifiedBadge}`,
    `💰 Mức lương: ${job.salary_text}`,
    `⏰ Ca làm: ${shiftsText}`,
    `📍 Khu vực: ${job.address}${nearUniNote}`,
    ...(deadlineLabel ? [`📅 Hạn nộp hồ sơ: ${deadlineLabel}`] : []),
    "",
    "👉 Xem chi tiết yêu cầu & Nhắn Zalo trực tiếp (không cần chấm/ib tránh trôi bài):",
    `${cleanOrigin}/viec-lam/${job.id}`,
    "",
    `#ViecLamSinhVienDaNang #ViecLamThemDaNang #${districtHashtag}`,
  ];

  return lines.join("\n");
}

export function buildDailyDigestFacebookPost(
  jobs: DbJobRow[],
  origin: string = getSiteUrl()
): string {
  const cleanOrigin = (origin || getSiteUrl()).replace(/\/+$/, "");
  const todayVn = getTodayVnDateString();
  const todayLabel = formatVnDateLabel(todayVn);

  const approvedJobs = jobs
    .filter((job) => job.status === "approved")
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

  const todayJobs = approvedJobs.filter(
    (job) => getVnDateString(job.created_at) === todayVn
  );

  const pickedJobs = (todayJobs.length > 0 ? todayJobs : approvedJobs).slice(
    0,
    8
  );

  const headerLine =
    todayJobs.length > 0
      ? `🔥 BẢN TIN VIỆC LÀM SINH VIÊN ĐÀ NẴNG HÔM NAY (${todayLabel}) — ${todayJobs.length} JOB MỚI:`
      : `🔥 TỔNG HỢP VIỆC LÀM SINH VIÊN ĐÀ NẴNG MỚI NHẤT (${todayLabel}):`;

  const bulletLines =
    pickedJobs.length > 0
      ? pickedJobs.map((job, idx) => {
          const code = formatJobCode(job.job_code, job.id);
          const vipTag = job.is_vip ? " [GẤP]" : "";
          return `${idx + 1}. [${job.district}]${vipTag} ${job.title} — ${job.company_name} | Lương: ${job.salary_text} (${code})`;
        })
      : ["Hiện đang cập nhật thêm tin tuyển dụng mới trong ngày hôm nay."];

  const lines = [
    headerLine,
    "",
    ...bulletLines,
    "",
    "👉 Xem đầy đủ danh sách việc làm hôm nay & bấm Nhắn Zalo trực tiếp tại đây (miễn phí 100%):",
    `${cleanOrigin}/ban-tin`,
    "",
    "#ViecLamSinhVienDaNang #ViecLamThemDaNang #BanTinViecLamDaNang #SVDaNang",
  ];

  return lines.join("\n");
}

export function buildApplicantsSummaryText(
  job: DbJobRow,
  applicants: AdminApplicationRow[]
): string {
  const header = `Danh sách ứng viên vị trí "${job.title}" - ${job.company_name} (${applicants.length} bạn):`;
  const rows = applicants.map(
    (app, index) =>
      `${index + 1}. ${app.student_name} | SĐT/Zalo: ${app.student_phone} | Trường: ${app.university} | Ca rảnh: ${app.available_time}`
  );
  return [header, "", ...rows].join("\n");
}
