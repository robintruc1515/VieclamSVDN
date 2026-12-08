export const SITE_NAME = "Việc làm Sinh viên Đà Nẵng";
export const DEFAULT_OG_IMAGE = "/images/cau-rong-hero.jpg";
export const DEFAULT_SITE_URL = "https://svdanang.vn";

export const ADMIN_ZALO_PHONE =
  process.env.NEXT_PUBLIC_ADMIN_ZALO_PHONE?.trim() || "0905000000";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const configured = raw || DEFAULT_SITE_URL;
  const withProtocol = /^https?:\/\//i.test(configured)
    ? configured
    : `https://${configured}`;

  return withProtocol.replace(/\/+$/, "");
}

export function getAdminZaloUrl(): string {
  const customUrl = process.env.NEXT_PUBLIC_ADMIN_ZALO_URL?.trim();
  if (customUrl) {
    return customUrl;
  }
  const cleanPhone = ADMIN_ZALO_PHONE.replace(/\s+/g, "");
  return `https://zalo.me/${cleanPhone}`;
}
