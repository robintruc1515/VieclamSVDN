const DEFAULT_ADMIN_EMAIL = "robintruc.15@gmail.com";

export function getAdminEmails(): string[] {
  const rawList =
    process.env.ADMIN_EMAILS?.trim() ||
    process.env.NEXT_PUBLIC_ADMIN_EMAILS?.trim() ||
    process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim() ||
    DEFAULT_ADMIN_EMAIL;

  const emails = rawList
    .split(/[\s,;]+/)
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  return emails.length > 0
    ? Array.from(new Set(emails))
    : [DEFAULT_ADMIN_EMAIL];
}

export const ADMIN_EMAIL = getAdminEmails()[0];

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return getAdminEmails().includes(normalized);
}

interface AuthLikeUser {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
}

export function isAdminUser(user: AuthLikeUser | null | undefined): boolean {
  if (!user) return false;
  if (isAdminEmail(user.email)) {
    return true;
  }
  return user.app_metadata?.role === "admin";
}
