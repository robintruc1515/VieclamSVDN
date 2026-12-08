export type ApplicationStatus = "sent" | "viewed" | "contacted" | "closed";

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
    stepIndex: number;
  }
> = {
  sent: {
    label: "Đã gửi",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    dotClass: "bg-slate-500",
    stepIndex: 0,
  },
  viewed: {
    label: "Đã xem",
    badgeClass: "bg-[#EFF6FF] text-[#0D47A1] border-blue-200",
    dotClass: "bg-[#0D47A1]",
    stepIndex: 1,
  },
  contacted: {
    label: "Đã liên hệ",
    badgeClass: "bg-green-50 text-[#16A34A] border-green-200",
    dotClass: "bg-[#16A34A]",
    stepIndex: 2,
  },
  closed: {
    label: "Đã tuyển đủ",
    badgeClass: "bg-orange-50 text-[#EA580C] border-orange-200",
    dotClass: "bg-[#F58220]",
    stepIndex: 2,
  },
};

export const SUGGESTED_SCREENING_QUESTIONS = [
  "Bạn có phương tiện đi lại (xe máy) không?",
  "Bạn có thể làm được cuối tuần / lễ Tết không?",
  "Bạn có thể gắn bó ít nhất 3 tháng không?",
] as const;

export function normalizeScreeningQuestions(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean)
    .slice(0, 3);
}

export function normalizeScreeningAnswers(
  raw: unknown
): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    const cleanKey = key.trim();
    const cleanVal = typeof value === "string" ? value.trim() : "";
    if (cleanKey && cleanVal) {
      result[cleanKey] = cleanVal;
    }
  }
  return result;
}

export function normalizePhoneDigits(phone: string): string {
  return phone.replace(/\s+/g, "").trim();
}

export interface DbJobRow {
  id: string;
  job_code?: string | null;
  title: string;
  company_name: string;
  company_logo: string | null;
  category: string;
  district: string;
  near_university: string;
  salary_text: string;
  shifts: string[] | null;
  address: string;
  description: string;
  requirements: string | null;
  zalo_phone: string;
  is_verified: boolean;
  is_vip: boolean;
  is_flagged?: boolean | null;
  status: "pending" | "approved" | "closed";
  deadline?: string | null;
  views_count?: number | null;
  screening_questions?: string[] | null;
  created_at: string;
}

const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function getVnDateString(dateInput: Date | string = new Date()): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: VN_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return year && month && day ? `${year}-${month}-${day}` : "";
}

export function getTodayVnDateString(): string {
  return getVnDateString(new Date());
}

export function getDefaultDeadlineDateString(daysFromNow = 14): string {
  const today = getTodayVnDateString();
  if (!today) return "";
  const base = new Date(`${today}T00:00:00Z`);
  base.setUTCDate(base.getUTCDate() + daysFromNow);
  return base.toISOString().slice(0, 10);
}

export function formatDeadlineDate(deadline?: string | null): string {
  if (!deadline) return "";
  const dateOnlyMatch = deadline.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnlyMatch) {
    return `${dateOnlyMatch[3]}/${dateOnlyMatch[2]}/${dateOnlyMatch[1]}`;
  }
  const parsed = new Date(deadline);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleDateString("vi-VN", {
    timeZone: VN_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function getDaysUntilDeadline(deadline?: string | null): number | null {
  if (!deadline) return null;
  const dateOnly = deadline.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return null;
  const today = getTodayVnDateString();
  if (!today) return null;

  const targetMs = Date.parse(`${dateOnly}T00:00:00Z`);
  const todayMs = Date.parse(`${today}T00:00:00Z`);
  return Math.round((targetMs - todayMs) / 86400000);
}

export function isDeadlineExpired(deadline?: string | null): boolean {
  const days = getDaysUntilDeadline(deadline);
  return days !== null && days < 0;
}

export function formatJobCode(
  jobCode?: string | null,
  fallbackId?: string
): string {
  const trimmed = jobCode?.trim();
  if (trimmed) return trimmed;
  if (fallbackId) {
    return `SV-${fallbackId.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
  }
  return "SV-0000";
}

export function formatVnDateLabel(dateStr: string): string {
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatPostedAt(createdAt: string): string {
  const createdMs = new Date(createdAt).getTime();
  if (Number.isNaN(createdMs)) return "Mới đăng";

  const diffMinutes = Math.max(0, Math.floor((Date.now() - createdMs) / 60000));
  if (diffMinutes < 5) return "Vừa đăng";
  if (diffMinutes < 60) return `Đăng ${diffMinutes} phút trước`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `Đăng ${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays <= 30) return `Đăng ${diffDays} ngày trước`;

  return new Date(createdAt).toLocaleDateString("vi-VN");
}
