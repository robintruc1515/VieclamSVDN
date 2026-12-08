"use client";

import { useEffect, useState } from "react";
import { BadgeCheck, CheckCircle2, Info, MapPin, Building2, X } from "lucide-react";

interface VerifiedBadgeModalProps {
  companyName: string;
  address: string;
  district: string;
}

const VERIFICATION_POINTS = [
  "Đã kiểm tra SĐT / Zalo liên hệ thực tế của nhà tuyển dụng.",
  "Đã đối chiếu địa chỉ làm việc cụ thể tại Đà Nẵng.",
  "Cam kết không thu phí hồ sơ / phí giữ chỗ từ sinh viên.",
];

export default function VerifiedBadgeModal({
  companyName,
  address,
  district,
}: VerifiedBadgeModalProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-1 text-[#16A34A] bg-green-50 hover:bg-green-100/80 border border-green-200/90 text-xs font-semibold px-2.5 py-1 rounded-full transition-colors cursor-pointer"
        aria-label="Xem thông tin xác thực của nhà tuyển dụng"
      >
        <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Đã xác thực</span>
        <Info className="w-3 h-3 text-[#16A34A]/80 shrink-0" />
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="verified-modal-title"
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border-t sm:border border-[#E2E8F0] p-5 pb-safe shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden flex justify-center mb-3">
              <div className="w-10 h-1.5 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-green-50 border border-green-200 text-[#16A34A] flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2
                    id="verified-modal-title"
                    className="text-base font-extrabold text-slate-900"
                  >
                    Tin tuyển dụng đã xác thực
                  </h2>
                  <p className="text-xs text-slate-500">
                    Được kiểm duyệt bởi đội ngũ svdanang.vn
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng hộp thoại xác thực"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 space-y-2 text-xs sm:text-sm">
              <div className="flex items-start gap-2">
                <Building2 className="w-4 h-4 text-[#0D47A1] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-[11px]">
                    Đơn vị tuyển dụng đã đối chiếu
                  </span>
                  <span className="font-bold text-slate-900">{companyName}</span>
                </div>
              </div>
              <div className="flex items-start gap-2 pt-2 border-t border-slate-200/70">
                <MapPin className="w-4 h-4 text-[#0D47A1] shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-500 block text-[11px]">
                    Địa chỉ làm việc ({district})
                  </span>
                  <span className="font-semibold text-slate-800">{address}</span>
                </div>
              </div>
            </div>

            <ul className="mt-4 space-y-2.5">
              {VERIFICATION_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-5 w-full min-h-[46px] rounded-2xl bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Đã hiểu
            </button>
          </div>
        </div>
      )}
    </>
  );
}
