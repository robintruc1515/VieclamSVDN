"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bookmark,
  ChevronRight,
  ClipboardList,
  Loader2,
  LogOut,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useStudentApp } from "@/components/StudentAppProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

function GoogleLogo({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.01h3.88c2.27-2.09 3.54-5.17 3.54-8.88z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

export default function AuthAccountModal() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    authUser,
    isAuthModalOpen,
    closeAuthModal,
    signOutUser,
    savedJobIds,
    setMobileView,
  } = useStudentApp();

  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setAvatarFailed(false);
  }, [authUser?.avatarUrl]);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    setError("");
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuthModal();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured()) {
      setError("Hệ thống chưa cấu hình Supabase Auth.");
      return;
    }

    setError("");
    setIsSigningIn(true);

    try {
      const nextPath = `${window.location.pathname}${window.location.search}`;
      document.cookie = `svdn_auth_next=${encodeURIComponent(
        nextPath
      )}; path=/; max-age=600; SameSite=Lax`;

      const supabase = createClient();
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            prompt: "select_account",
          },
        },
      });

      if (oauthError) {
        setError(
          "Không thể mở đăng nhập Google lúc này. Vui lòng thử lại sau."
        );
        setIsSigningIn(false);
      }
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
      setIsSigningIn(false);
    }
  };

  const handleGoSavedJobs = () => {
    setMobileView("saved");
    closeAuthModal();
    if (pathname !== "/") {
      router.push("/#viec-lam-moi");
    } else {
      const el = document.getElementById("viec-lam-moi");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleGoApplications = () => {
    closeAuthModal();
    router.push("/don-cua-toi");
  };

  const handleGoAdmin = () => {
    closeAuthModal();
    router.push("/admin");
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutUser();
      closeAuthModal();
      router.refresh();
    } catch {
      setError("Không thể đăng xuất lúc này.");
    } finally {
      setIsSigningOut(false);
    }
  };

  const initialLetter =
    (authUser?.fullName || authUser?.email || "S").charAt(0).toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm p-0 sm:p-4"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-account-modal-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border-t sm:border border-[#E2E8F0] shadow-2xl overflow-hidden pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
        </div>

        <div className="flex items-center justify-between gap-3 px-5 pt-3.5 pb-3 border-b border-slate-100">
          <h2
            id="auth-account-modal-title"
            className="text-base sm:text-lg font-extrabold text-[#0D47A1]"
          >
            {authUser ? "Tài khoản của bạn" : "Đăng nhập 1 chạm"}
          </h2>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Đóng cửa sổ tài khoản"
            className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">
          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {authUser ? (
            <div className="space-y-4">
              {/* User Info Card */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
                {authUser.avatarUrl && !avatarFailed ? (
                  <img
                    src={authUser.avatarUrl}
                    alt={authUser.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-12 h-12 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-[#0D47A1] text-white font-extrabold text-base flex items-center justify-center shrink-0">
                    {initialLetter}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                    {authUser.fullName}
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {authUser.email}
                  </p>
                </div>
              </div>

              {/* Quick Shortcuts */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleGoSavedJobs}
                  className="w-full min-h-[50px] px-4 py-3 rounded-2xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] hover:border-[#0D47A1]/35 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-800">
                    <Bookmark className="w-4 h-4 text-[#F58220]" />
                    <span>Việc đã lưu</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D47A1]">
                    <span className="px-2 py-0.5 rounded-full bg-[#EFF6FF]">
                      {savedJobIds.length} tin
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleGoApplications}
                  className="w-full min-h-[50px] px-4 py-3 rounded-2xl border border-[#E2E8F0] bg-white hover:bg-[#EFF6FF] hover:border-[#0D47A1]/35 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-sm font-bold text-slate-800">
                    <ClipboardList className="w-4 h-4 text-[#0D47A1]" />
                    <span>Đơn đã nộp</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>

                {authUser.isAdmin && (
                  <button
                    type="button"
                    onClick={handleGoAdmin}
                    className="w-full min-h-[50px] px-4 py-3 rounded-2xl border border-orange-200 bg-orange-50/70 hover:bg-orange-100/70 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#EA580C]">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Trang quản trị Admin</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#EA580C]" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="w-full min-h-[46px] rounded-2xl border border-red-200 bg-red-50 hover:bg-red-100 disabled:opacity-65 text-red-700 font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isSigningOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LogOut className="w-4 h-4" />
                )}
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] border border-blue-200/80 text-[#0D47A1] flex items-center justify-center mx-auto">
                <User className="w-6 h-6" />
              </div>

              <div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Lưu việc làm yêu thích, tự điền thông tin ứng tuyển và theo dõi
                  trạng thái đơn trên mọi thiết bị.
                </p>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isSigningIn}
                className="w-full min-h-[52px] px-4 py-3 rounded-2xl border-2 border-[#E2E8F0] hover:border-[#0D47A1] bg-white hover:bg-[#F8FAFC] disabled:opacity-70 text-slate-900 font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-3 shadow-sm transition-all cursor-pointer"
              >
                {isSigningIn ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-[#0D47A1]" />
                    <span>Đang chuyển tới Google...</span>
                  </>
                ) : (
                  <>
                    <GoogleLogo className="w-5 h-5 shrink-0" />
                    <span>Tiếp tục với Google</span>
                  </>
                )}
              </button>

              <p className="inline-flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-[#F58220] shrink-0" />
                <span>Không cần tạo mật khẩu • Miễn phí 100% cho sinh viên</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
