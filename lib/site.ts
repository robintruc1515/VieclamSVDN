export const SITE_NAME = "Việc làm Sinh viên Đà Nẵng";
export const DEFAULT_OG_IMAGE = "/images/cau-rong-hero.jpg";
export const DEFAULT_SITE_URL = "https://svdanang.vn";

export const ADMIN_ZALO_PHONE =
  process.env.NEXT_PUBLIC_ADMIN_ZALO_PHONE?.trim() || "0785555422";

export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "info@svdanang.vn";

export const CONTACT_LOCATION = "Đà Nẵng, Việt Nam";

export const COMMUNITY_FACEBOOK_URL =
  process.env.NEXT_PUBLIC_COMMUNITY_FACEBOOK_URL?.trim() ||
  "https://www.facebook.com/groups/vieclamsinhviendanang/";

export function formatPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D+/g, "");
  if (digits.length === 10) {
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  return phone;
}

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
