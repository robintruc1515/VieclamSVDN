"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  ExternalLink,
  Phone,
  Search,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useStudentApp } from "@/components/StudentAppProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  APPLICATION_STATUS_META,
  formatPostedAt,
  normalizePhoneDigits,
  type ApplicationStatus,
} from "@/lib/format";

interface TrackedApplicationRow {
  id: string;
  job_id: string;
  job_title: string;
  company_name: string;
  status: ApplicationStatus;
  created_at: string;
}

function normalizeStatus(raw: unknown): ApplicationStatus {
  if (
    raw === "sent" ||
    raw === "viewed" ||
    raw === "contacted" ||
    raw === "closed"
  ) {
    return raw;
  }
  return "sent";
}

function StatusStepper({ status }: { status: ApplicationStatus }) {
  const isClosed = status === "closed";
  const stepIndex = APPLICATION_STATUS_META[status].stepIndex;

  const steps = [
    { key: "sent", label: "Đã gửi" },
    { key: "viewed", label: "Đã xem" },
    {
      key: isClosed ? "closed" : "contacted",
      label: isClosed ? "Đã tuyển đủ" : "Đã liên hệ",
    },
  ];

  return (
    <div className="pt-2">
      <div className="grid grid-cols-3 gap-1.5 items-center">
        {steps.map((step, idx) => {
          const completed = idx <= stepIndex;
          const isFinalClosed = isClosed && idx === 2;

          return (
            <div key={step.key} className="space-y-1">
              <div
                className={`h-2 rounded-full transition-colors ${
                  isFinalClosed
                    ? "bg-[#F58220]"
                    : completed
                      ? idx === 2
                        ? "bg-[#16A34A]"
                        : "bg-[#0D47A1]"
                      : "bg-slate-200"
                }`}
              />
              <p
                className={`text-[11px] font-bold text-center truncate ${
                  isFinalClosed
                    ? "text-[#EA580C]"
                    : completed
                      ? idx === 2
                        ? "text-[#16A34A]"
                        : "text-[#0D47A1]"
                      : "text-slate-400"
                }`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MyApplicationsTracker() {
  const { studentProfile, isHydrated } = useStudentApp();
  const [phoneInput, setPhoneInput] = useState("");
  const [searchedPhone, setSearchedPhone] = useState("");
  const [applications, setApplications] = useState<TrackedApplicationRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [autoFilledFromDevice, setAutoFilledFromDevice] = useState(false);
  const [error, setError] = useState("");

  const lookupApplications = useCallback(async (rawPhone: string) => {
    const cleanPhone = normalizePhoneDigits(rawPhone);
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setError("Vui lòng nhập số điện thoại hợp lệ (VD: 0905123456).");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Chưa cấu hình kết nối Supabase.");
      return;
    }

    setError("");
    setIsLoading(true);
    setSearchedPhone(cleanPhone);

    try {
      const supabase = createClient();
      const { data, error: rpcError } = await supabase.rpc(
        "get_applications_by_phone",
        { p_phone: cleanPhone }
      );

      if (rpcError) {
        setError(
          "Không thể tra cứu lúc này. Nếu vừa nâng cấp hệ thống, vui lòng chạy migration_v3.sql trên Supabase."
        );
        setApplications([]);
        return;
      }

      const rows = Array.isArray(data)
        ? data.map((item) => ({
            id: String(item.id),
            job_id: String(item.job_id),
            job_title: String(item.job_title || "Tin tuyển dụng"),
            company_name: String(item.company_name || ""),
            status: normalizeStatus(item.status),
            created_at: String(item.created_at || new Date().toISOString()),
          }))
        : [];

      setApplications(rows);
      setHasSearched(true);
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    if (studentProfile?.phone && !hasSearched && !searchedPhone) {
      setPhoneInput(studentProfile.phone);
      setAutoFilledFromDevice(true);
      void lookupApplications(studentProfile.phone);
    }
  }, [isHydrated, studentProfile, hasSearched, searchedPhone, lookupApplications]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAutoFilledFromDevice(false);
    void lookupApplications(phoneInput);
  };

  return (
    <div className="space-y-4">
      {/* Search Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3">
        {autoFilledFromDevice && searchedPhone && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-green-50 border border-green-200/80 text-xs font-semibold text-[#16A34A]">
            <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Tự động tra cứu theo SĐT đã lưu trên thiết bị của bạn (
              <strong>{searchedPhone}</strong>).
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="tel"
              inputMode="tel"
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Nhập SĐT bạn đã dùng để ứng tuyển (VD: 0905123456)..."
              aria-label="Số điện thoại tra cứu đơn ứng tuyển"
              className="w-full min-h-[48px] pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="min-h-[48px] px-5 rounded-2xl bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-65 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>{isLoading ? "Đang tra cứu..." : "Tra cứu đơn"}</span>
          </button>
        </form>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          Bảo mật riêng tư: Hệ thống chỉ hiển thị danh sách đơn khớp chính xác số điện thoại bạn nhập.
        </p>

        {error && (
          <div className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Results List */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
          <Clock className="w-8 h-8 text-[#0D47A1] mx-auto mb-2 animate-pulse" />
          <p className="text-sm font-bold text-slate-700">
            Đang tải trạng thái đơn ứng tuyển...
          </p>
        </div>
      ) : hasSearched && applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
          <p className="text-sm sm:text-base font-bold text-slate-900">
            Chưa tìm thấy đơn ứng tuyển nào với SĐT {searchedPhone}
          </p>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
            Kiểm tra lại số điện thoại bạn đã nhập khi bấm &ldquo;Ứng tuyển 1 chạm&rdquo; hoặc khám phá thêm việc làm mới trên trang chủ nhé.
          </p>
          <Link
            href="/"
            className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#F58220] hover:bg-[#EA580C] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center"
          >
            Tìm việc làm ngay
          </Link>
        </div>
      ) : applications.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <p className="text-xs sm:text-sm font-bold text-slate-700">
              Tìm thấy{" "}
              <span className="text-[#0D47A1]">{applications.length}</span> đơn
              ứng tuyển cho SĐT {searchedPhone}
            </p>
          </div>

          {applications.map((item) => {
            const meta = APPLICATION_STATUS_META[item.status];
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}
                        />
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-slate-400 font-medium">
                        Nộp {formatPostedAt(item.created_at).replace(/^Đăng\s+/i, "")}
                      </span>
                    </div>

                    <Link
                      href={`/viec-lam/${item.job_id}`}
                      className="block text-base font-extrabold text-slate-900 hover:text-[#0D47A1] leading-snug"
                    >
                      {item.job_title}
                    </Link>
                    <p className="text-xs sm:text-sm font-semibold text-[#1565C0] mt-0.5">
                      {item.company_name}
                    </p>
                  </div>

                  <Link
                    href={`/viec-lam/${item.job_id}`}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#E2E8F0] hover:border-[#0D47A1] text-slate-700 hover:text-[#0D47A1] font-bold text-xs inline-flex items-center justify-center gap-1.5 shrink-0 self-start transition-colors whitespace-nowrap"
                  >
                    <span>Xem tin</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Progress Bar: Đã gửi -> Đã xem -> Đã liên hệ / Đã tuyển đủ */}
                <StatusStepper status={item.status} />
              </article>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
          <CheckCircle2 className="w-10 h-10 text-[#0D47A1] mx-auto mb-2.5" />
          <p className="text-sm sm:text-base font-bold text-slate-900">
            Nhập số điện thoại để xem tiến độ hồ sơ
          </p>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Theo dõi ngay nhà tuyển dụng đã xem hay đã liên hệ hồ sơ của bạn chưa.
          </p>
        </div>
      )}
    </div>
  );
}
