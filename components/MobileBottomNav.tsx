"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  GraduationCap,
  Bookmark,
  ClipboardList,
  User,
  X,
  Check,
  MapPin,
} from "lucide-react";
import { UNIVERSITIES, type University } from "@/data/mockJobs";
import { useStudentApp } from "@/components/StudentAppProvider";

const UNIVERSITY_LOCATIONS: Record<University, string> = {
  "ĐH Bách Khoa": "Hòa Khánh, Liên Chiểu",
  "ĐH Kinh Tế": "Mỹ An, Ngũ Hành Sơn",
  "ĐH Duy Tân": "Hải Châu & Thanh Khê",
  "ĐH Sư Phạm": "Tôn Đức Thắng, Liên Chiểu",
  "ĐH FPT": "KĐT FPT City, Ngũ Hành Sơn",
  "ĐH Ngoại Ngữ": "Lương Nhữ Học, Cẩm Lệ",
};

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    savedJobIds,
    mobileView,
    setMobileView,
    mobileUniversity,
    setMobileUniversity,
    isUniSheetOpen,
    setIsUniSheetOpen,
    universityCounts,
    authUser,
    isAuthModalOpen,
    openAuthModal,
  } = useStudentApp();

  // Hide Bottom Nav on Job Detail Page or Admin pages
  if (pathname.startsWith("/viec-lam/") || pathname.startsWith("/admin")) {
    return null;
  }

  const isJobsTab =
    pathname === "/" && mobileView === "jobs" && !isUniSheetOpen && !isAuthModalOpen;
  const isUniTab =
    !isAuthModalOpen && (isUniSheetOpen || (pathname === "/" && !!mobileUniversity));
  const isSavedTab =
    pathname === "/" && mobileView === "saved" && !isUniSheetOpen && !isAuthModalOpen;
  const isAppsTab = pathname === "/don-cua-toi" && !isUniSheetOpen && !isAuthModalOpen;
  const isAccountTab = isAuthModalOpen;

  const handleSelectUniversity = (uni: University | "") => {
    setMobileUniversity(uni);
    setMobileView("jobs");
    setIsUniSheetOpen(false);
    if (pathname !== "/") {
      router.push("/");
    }
  };

  return (
    <>
      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0] pb-safe"
      >
        <div className="grid grid-cols-5 h-14">
          {/* 1. Việc làm */}
          <button
            type="button"
            onClick={() => {
              setIsUniSheetOpen(false);
              setMobileView("jobs");
              if (pathname !== "/") router.push("/");
            }}
            className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
              isJobsTab && !mobileUniversity
                ? "text-[#0D47A1]"
                : "text-slate-500 active:text-[#0D47A1]"
            }`}
          >
            <Briefcase
              className={`w-5 h-5 ${
                isJobsTab && !mobileUniversity ? "stroke-[2.4]" : "stroke-[1.9]"
              }`}
            />
            <span>Việc làm</span>
          </button>

          {/* 2. Gần trường */}
          <button
            type="button"
            onClick={() => setIsUniSheetOpen(true)}
            className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
              isUniTab
                ? "text-[#0D47A1]"
                : "text-slate-500 active:text-[#0D47A1]"
            }`}
          >
            <div className="relative">
              <GraduationCap
                className={`w-5 h-5 ${
                  isUniTab ? "stroke-[2.4]" : "stroke-[1.9]"
                }`}
              />
              {mobileUniversity && (
                <span className="absolute -top-0.5 -right-1.5 w-2 h-2 rounded-full bg-[#F58220]" />
              )}
            </div>
            <span>Gần trường</span>
          </button>

          {/* 3. Đã lưu */}
          <button
            type="button"
            onClick={() => {
              setIsUniSheetOpen(false);
              setMobileView("saved");
              if (pathname !== "/") router.push("/");
            }}
            className={`relative min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
              isSavedTab
                ? "text-[#0D47A1]"
                : "text-slate-500 active:text-[#0D47A1]"
            }`}
          >
            <div className="relative">
              <Bookmark
                className={`w-5 h-5 ${
                  isSavedTab
                    ? "fill-[#0D47A1] stroke-[2.2]"
                    : "stroke-[1.9]"
                }`}
              />
              {savedJobIds.length > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F58220] text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {savedJobIds.length}
                </span>
              )}
            </div>
            <span>Đã lưu</span>
          </button>

          {/* 4. Đơn nộp (/don-cua-toi) */}
          <button
            type="button"
            onClick={() => {
              setIsUniSheetOpen(false);
              router.push("/don-cua-toi");
            }}
            className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
              isAppsTab
                ? "text-[#0D47A1]"
                : "text-slate-500 active:text-[#0D47A1]"
            }`}
          >
            <ClipboardList
              className={`w-5 h-5 ${
                isAppsTab ? "stroke-[2.4]" : "stroke-[1.9]"
              }`}
            />
            <span className="text-[10px] whitespace-nowrap">Đơn của tôi</span>
          </button>

          {/* 5. Tài khoản / Đăng nhập */}
          <button
            type="button"
            onClick={() => {
              setIsUniSheetOpen(false);
              openAuthModal();
            }}
            className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 text-[10.5px] font-semibold transition-colors ${
              isAccountTab
                ? "text-[#0D47A1]"
                : "text-slate-500 active:text-[#0D47A1]"
            }`}
          >
            {authUser ? (
              authUser.avatarUrl ? (
                <img
                  src={authUser.avatarUrl}
                  alt={authUser.fullName}
                  referrerPolicy="no-referrer"
                  className={`w-5 h-5 rounded-full object-cover border ${
                    isAccountTab ? "border-[#0D47A1]" : "border-slate-300"
                  }`}
                />
              ) : (
                <span className="w-5 h-5 rounded-full bg-[#0D47A1] text-white text-[10px] font-bold flex items-center justify-center">
                  {(authUser.fullName || authUser.email || "S")
                    .charAt(0)
                    .toUpperCase()}
                </span>
              )
            ) : (
              <User
                className={`w-5 h-5 ${
                  isAccountTab ? "stroke-[2.4]" : "stroke-[1.9]"
                }`}
              />
            )}
            <span className="text-[10px] whitespace-nowrap">
              {authUser ? "Tài khoản" : "Đăng nhập"}
            </span>
          </button>
        </div>
      </nav>

      {/* "Gần trường" University Filter Bottom Sheet */}
      {isUniSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setIsUniSheetOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="uni-sheet-title"
        >
          <div
            className="w-full bg-white rounded-t-3xl border-t border-[#E2E8F0] px-4 pt-3 pb-6 pb-safe max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-3" />

            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h2
                  id="uni-sheet-title"
                  className="text-base font-extrabold text-slate-900"
                >
                  Tìm việc gần trường Đại học
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Chọn trường bạn đang học để lọc việc làm quanh khu vực
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsUniSheetOpen(false)}
                aria-label="Đóng"
                className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-3 space-y-2">
              {UNIVERSITIES.map((uni) => {
                const count = universityCounts[uni] ?? 0;
                const active = mobileUniversity === uni;
                return (
                  <button
                    key={uni}
                    type="button"
                    onClick={() => handleSelectUniversity(uni)}
                    className={`w-full min-h-[54px] px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-colors ${
                      active
                        ? "bg-[#EFF6FF] border-[#0D47A1] text-[#0D47A1]"
                        : "bg-white border-[#E2E8F0] text-slate-800 active:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? "bg-[#0D47A1] text-white"
                            : "bg-[#F8FAFC] text-[#0D47A1]"
                        }`}
                      >
                        <GraduationCap className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate">Gần {uni}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3 shrink-0" />
                          {UNIVERSITY_LOCATIONS[uni]}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-semibold text-slate-500 bg-[#F8FAFC] px-2.5 py-1 rounded-full border border-slate-200/80">
                        {count} việc
                      </span>
                      {active && (
                        <Check className="w-4 h-4 text-[#0D47A1] stroke-[2.5]" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {mobileUniversity && (
              <button
                type="button"
                onClick={() => handleSelectUniversity("")}
                className="mt-3 w-full min-h-[48px] rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm"
              >
                Bỏ lọc trường (Xem tất cả Đà Nẵng)
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
