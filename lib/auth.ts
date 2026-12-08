export const ADMIN_EMAIL = (
  process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim() || "robintruc.15@gmail.com"
).toLowerCase();

interface AuthLikeUser {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
}

export function isAdminUser(user: AuthLikeUser | null | undefined): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") {
    return true;
  }
  return Boolean(user.email && user.email.toLowerCase() === ADMIN_EMAIL);
}
