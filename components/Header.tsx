"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  X,
  Plus,
  User,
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
  const { setMobileView, authUser, openAuthModal } = useStudentApp();
  const isDetailPage = pathname.startsWith("/viec-lam/");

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
            {authUser ? (
              <button
                type="button"
                onClick={openAuthModal}
                aria-label="Mở thông tin tài khoản"
                className="inline-flex items-center gap-2 rounded-full border border-[#1565C0]/30 bg-[#EFF6FF] hover:bg-blue-100 text-[#0D47A1] font-bold text-[13px] pl-1.5 pr-3.5 py-1 transition-colors min-h-[40px] max-w-[180px] cursor-pointer"
              >
                {authUser.avatarUrl ? (
                  <img
                    src={authUser.avatarUrl}
                    alt={authUser.fullName}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-white shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-full bg-[#0D47A1] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {(authUser.fullName || authUser.email || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </span>
                )}
                <span className="truncate">{authUser.fullName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={openAuthModal}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#1565C0]/40 bg-[#EFF6FF] hover:bg-blue-100 text-[#0D47A1] font-semibold text-[13px] px-3.5 py-2 transition-colors min-h-[40px] whitespace-nowrap cursor-pointer"
              >
                <User className="w-4 h-4 shrink-0" />
                <span>Đăng nhập</span>
              </button>
            )}

            <Link
              href="/dang-tin"
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#F58220] hover:bg-[#EA580C] active:scale-[0.98] text-white font-bold text-[13px] px-4 py-2 shadow-sm transition-all min-h-[40px] whitespace-nowrap"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Đăng tin tuyển dụng</span>
            </Link>
          </div>
        </div>
      </header>
    </>
  );
}
