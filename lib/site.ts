export const SITE_NAME = "Việc làm Sinh viên Đà Nẵng";
export const DEFAULT_OG_IMAGE = "/images/cau-rong-hero.jpg";

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";

  return configured.replace(/\/+$/, "");
}
