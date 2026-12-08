import type { DbJobRow } from "@/lib/format";
import { getSiteUrl } from "@/lib/site";

export interface AdminApplicationRow {
  id: string;
  job_id: string;
  student_name: string;
  student_phone: string;
  university: string;
  available_time: string;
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

  const lines = [
    `🔥 [TUYỂN DỤNG - ${job.district}] ${job.title}`,
    `🏪 Đơn vị: ${job.company_name}${verifiedBadge}`,
    `💰 Mức lương: ${job.salary_text}`,
    `⏰ Ca làm: ${shiftsText}`,
    `📍 Khu vực: ${job.address}${nearUniNote}`,
    "",
    "👉 Xem chi tiết yêu cầu & Nhắn Zalo trực tiếp (không cần chấm/ib tránh trôi bài):",
    `${cleanOrigin}/viec-lam/${job.id}`,
    "",
    `#ViecLamSinhVienDaNang #ViecLamThemDaNang #${districtHashtag}`,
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
