export const SITE_NAME = "Việc làm Sinh viên Đà Nẵng";
export const DEFAULT_OG_IMAGE = "/images/cau-rong-hero.jpg";
export const DEFAULT_SITE_URL = "https://svdanang.vn";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const configured = raw || DEFAULT_SITE_URL;
  const withProtocol = /^https?:\/\//i.test(configured)
    ? configured
    : `https://${configured}`;

  return withProtocol.replace(/\/+$/, "");
}
