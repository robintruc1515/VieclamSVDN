"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  X,
  Mail,
  Lock,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { useStudentApp } from "@/components/StudentAppProvider";

const NAV_ITEMS = [
  { label: "TRANG CHỦ", href: "/", hasDropdown: false },
  { label: "BẢN TIN", href: "/ban-tin", hasDropdown: false },
  { label: "VIỆC LÀM", href: "/#viec-lam-moi", hasDropdown: true },
  { label: "ĐƠN CỦA TÔI", href: "/don-cua-toi", hasDropdown: false },
  { label: "BÁO GIÁ", href: "/bao-gia", hasDropdown: false },
  { label: "CẨM NANG", href: "/#cam-nang", hasDropdown: false },
];

const TOP_BANNER_STORAGE_KEY = "svdn_top_banner_closed";

function StudentBriefcaseLogo({ compact = false }: { compact?: boolean }) {
  return (
    <svg
      viewBox="0 0 56 56"
      className={compact ? "w-8 h-8 shrink-0" : "w-11 h-11 shrink-0"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M28 4L10 12L28 20L46 12L28 4Z" fill="#0D47A1" />
      <path
        d="M17 15.5V21C17 23.8 21.9 26 28 26C34.1 26 39 23.8 39 21V15.5L28 20.5L17 15.5Z"
        fill="#1565C0"
      />
      <path
        d="M13 13.5V22"
        stroke="#F58220"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="13" cy="23" r="2.2" fill="#F58220" />
      <circle cx="28" cy="24.5" r="5.5" fill="#F58220" />
      <path
        d="M22 33V30.8C22 29.5 23 28.5 24.3 28.5H31.7C33 28.5 34 29.5 34 30.8V33"
        stroke="#0D47A1"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <rect x="10" y="32" width="36" height="20" rx="5" fill="#0D47A1" />
      <path
        d="M10 38.5C10 35 12.5 32 16 32H40C43.5 32 46 35 46 38.5V40.5L28 43.5L10 40.5V38.5Z"
        fill="#1565C0"
      />
      <rect x="25" y="39.5" width="6" height="5.5" rx="1.5" fill="#FFFFFF" />
      <rect x="26.5" y="41" width="3" height="2.5" rx="0.8" fill="#F58220" />
    </svg>
  );
}

export default function Header() {
  const pathname = usePathname();
  const { setMobileView } = useStudentApp();
  const isDetailPage = pathname.startsWith("/viec-lam/");

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(TOP_BANNER_STORAGE_KEY) === "1") {
        setBannerDismissed(true);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem(TOP_BANNER_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) return;
    setLoginSuccess(true);
  };

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* ================= SLIM TOP ANNOUNCEMENT BAR ================= */}
      {!bannerDismissed && (
        <div
          className={`${
            isDetailPage ? "hidden md:block" : "block"
          } bg-gradient-to-r from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white border-b border-white/10`}
        >
          <div className="max-w-[1200px] mx-auto px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2 text-[11.5px] sm:text-xs font-semibold">
            <Link
              href="/ban-tin"
              className="flex-1 text-center truncate hover:underline underline-offset-2 py-0.5"
            >
              🔥 Tổng hợp việc làm sinh viên mới nhất hôm nay —{" "}
              <span className="text-[#FDBA74] font-extrabold">Xem ngay →</span>
            </Link>
            <button
              type="button"
              onClick={handleDismissBanner}
              aria-label="Đóng thông báo"
              className="w-7 h-7 min-w-[28px] min-h-[28px] rounded-full hover:bg-white/15 flex items-center justify-center text-white/85 hover:text-white shrink-0 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ================= MOBILE MINIMALIST HEADER (56px, < md) ================= */}
      {!isDetailPage && (
        <header className="md:hidden sticky top-0 z-40 h-14 bg-white/90 backdrop-blur-md border-b border-[#E2E8F0]">
          <div className="h-full px-4 flex items-center justify-between gap-2">
            <Link
              href="/"
              onClick={() => setMobileView("jobs")}
              className="min-h-[44px] inline-flex items-center gap-2 focus:outline-none"
            >
              <StudentBriefcaseLogo compact />
              <span className="text-[15px] font-extrabold tracking-tight text-slate-900">
                Việc làm{" "}
                <span className="text-[#0D47A1]">SV Đà Nẵng</span>
              </span>
            </Link>

            <Link
              href="/dang-tin"
              className="min-h-[44px] min-w-[44px] px-4 rounded-full bg-[#F58220] active:bg-[#EA580C] text-white font-bold text-xs inline-flex items-center justify-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Đăng tin</span>
            </Link>
          </div>
        </header>
      )}

      {/* ================= DESKTOP FULL PORTAL HEADER (>= md) ================= */}
      <header className="hidden md:block sticky top-0 z-40 bg-white border-b border-slate-200/85 shadow-sm">
        <div className="max-w-[1200px] mx-auto px-5 h-[74px] flex items-center justify-between gap-2.5 xl:gap-4">
          {/* Left Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 focus:outline-none shrink-0"
          >
            <StudentBriefcaseLogo />
            <div className="flex flex-col">
              <span className="text-[18px] font-black tracking-tight text-[#0D47A1] leading-none uppercase">
                VIỆC LÀM
              </span>
              <span className="text-[13.5px] font-extrabold tracking-tight text-[#F58220] leading-tight uppercase mt-0.5">
                SINH VIÊN ĐÀ NẴNG
              </span>
              <span className="text-[10.5px] text-slate-500 font-medium leading-tight mt-0.5">
                Kết nối việc làm - Dẫn lối tương lai
              </span>
            </div>
          </Link>

          {/* Center Navigation (Desktop) */}
          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-3.5 xl:gap-6 shrink-0"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.startsWith("/#") &&
                    pathname.startsWith(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`relative py-2 text-[12px] xl:text-[13px] font-bold tracking-wide whitespace-nowrap inline-flex items-center gap-1 transition-colors ${
                    isActive
                      ? "text-[#0D47A1]"
                      : "text-slate-700 hover:text-[#0D47A1]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#1565C0] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setLoginSuccess(false);
                setLoginModalOpen(true);
              }}
              className="inline-flex items-center justify-center rounded-lg border border-[#1565C0]/40 bg-[#EFF6FF] hover:bg-blue-100 text-[#0D47A1] font-semibold text-[13px] px-4 py-2 transition-colors min-h-[40px] whitespace-nowrap cursor-pointer"
            >
              Đăng nhập
            </button>

            <Link
              href="/dang-tin"
              className="inline-flex items-center justify-center rounded-lg bg-[#F58220] hover:bg-[#EA580C] active:scale-[0.98] text-white font-bold text-[13px] px-4 py-2 shadow-sm transition-all min-h-[40px] whitespace-nowrap"
            >
              Đăng tin tuyển dụng
            </Link>
          </div>
        </div>
      </header>

      {/* Desktop Login Modal */}
      {loginModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4"
          onClick={() => setLoginModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-modal-title"
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2
                id="login-modal-title"
                className="text-lg font-extrabold text-[#0D47A1]"
              >
                Đăng nhập tài khoản
              </h2>
              <button
                type="button"
                onClick={() => setLoginModalOpen(false)}
                className="w-11 h-11 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {loginSuccess ? (
              <div className="py-6 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#16A34A] mx-auto mb-3" />
                <p className="font-bold text-slate-900">
                  Đăng nhập thử nghiệm thành công!
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Xin chào {loginEmail}, bạn có thể lưu việc làm và ứng tuyển nhanh ngay bây giờ.
                </p>
                <button
                  type="button"
                  onClick={() => setLoginModalOpen(false)}
                  className="mt-5 w-full bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm py-3 rounded-lg min-h-[44px]"
                >
                  Tiếp tục tìm việc
                </button>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email hoặc Số điện thoại
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="sinhvien@danang.edu.vn"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-[#1565C0] outline-none min-h-[44px]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:border-[#1565C0] outline-none min-h-[44px]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm py-3 rounded-lg transition-colors min-h-[44px]"
                >
                  Đăng nhập
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
