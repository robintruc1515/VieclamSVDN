export interface DbJobRow {
  id: string;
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
  status: "pending" | "approved" | "closed";
  created_at: string;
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
