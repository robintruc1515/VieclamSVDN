"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flag, Loader2, Send, X } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  buildSubmissionFingerprint,
  checkClientRateLimit,
  recordClientSubmission,
} from "@/lib/antiSpam";

interface ReportJobButtonProps {
  jobId: string;
  jobCode: string;
  jobTitle: string;
}

const REPORT_REASONS = [
  "Nghi ngờ lừa đảo / Thu phí",
  "Thông tin lương sai sự thật",
  "Đã tuyển đủ",
  "Khác",
] as const;

export default function ReportJobButton({
  jobId,
  jobCode,
  jobTitle,
}: ReportJobButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [note, setNote] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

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

  const handleOpen = () => {
    setError("");
    setIsSubmitted(false);
    setReason(REPORT_REASONS[0]);
    setNote("");
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Vui lòng chọn lý do báo cáo.");
      return;
    }
    if (reason === "Khác" && !note.trim()) {
      setError("Vui lòng mô tả ngắn lý do báo cáo để Admin kiểm tra.");
      return;
    }
    if (!isSupabaseConfigured()) {
      setError("Hệ thống chưa cấu hình kết nối cơ sở dữ liệu.");
      return;
    }

    const fingerprint = buildSubmissionFingerprint([jobId, reason, note]);
    const rate = checkClientRateLimit("report", fingerprint);
    if (!rate.allowed) {
      setError(
        rate.isDuplicate
          ? `Bạn vừa gửi báo cáo này rồi. Vui lòng đợi ${rate.retryAfterSeconds} giây.`
          : `Bạn thao tác quá nhanh. Vui lòng đợi ${rate.retryAfterSeconds} giây rồi thử lại.`
      );
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/public/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "report",
          website: honeypot,
          data: {
            job_id: jobId,
            reason: reason.trim(),
            note: note.trim(),
            reporter_contact: reporterContact.trim(),
          },
        }),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !payload.ok) {
        setError(
          payload.error ||
            "Không thể gửi báo cáo lúc này. Vui lòng thử lại sau hoặc nhắn Zalo Admin."
        );
        return;
      }

      recordClientSubmission("report", fingerprint);
      setIsSubmitted(true);
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100/80 border border-red-200/80 px-3 py-2 rounded-xl transition-colors cursor-pointer"
      >
        <Flag className="w-3.5 h-3.5 shrink-0" />
        <span>Báo cáo tin tuyển dụng</span>
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setIsOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-job-modal-title"
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border-t sm:border border-[#E2E8F0] max-h-[92vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden flex justify-center pt-2.5">
              <div className="w-10 h-1.5 rounded-full bg-slate-200" />
            </div>

            <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-3.5 border-b border-slate-100">
              <div className="min-w-0">
                <h2
                  id="report-job-modal-title"
                  className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2"
                >
                  <Flag className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Báo cáo tin tuyển dụng</span>
                </h2>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  Mã tin: <strong className="text-slate-700">{jobCode}</strong> •{" "}
                  {jobTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng cửa sổ báo cáo"
                className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSubmitted ? (
              <div className="p-6 text-center pb-safe">
                <div className="w-14 h-14 rounded-full bg-green-50 border border-green-200 text-[#16A34A] flex items-center justify-center mx-auto mb-3.5">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  Cảm ơn bạn đã báo cáo!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                  Admin <strong className="text-[#0D47A1]">svdanang.vn</strong> đã tiếp
                  nhận phản hồi cho tin <strong>{jobCode}</strong>. Tin nhận từ 3
                  báo cáo sẽ được tự động tạm ẩn để kiểm tra bảo vệ sinh viên.
                </p>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="mt-5 w-full min-h-[46px] rounded-2xl bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-5 space-y-4 pb-safe">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="report-job-website">Website</label>
                  <input
                    id="report-job-website"
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                {error && (
                  <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <p className="text-xs font-bold text-slate-700 mb-2">
                    Lý do bạn báo cáo tin này <span className="text-red-500">*</span>
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {REPORT_REASONS.map((item) => {
                      const active = reason === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setReason(item)}
                          className={`min-h-[44px] w-full text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active
                              ? "border-red-500 bg-red-50 text-red-700"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span>{item}</span>
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                              active
                                ? "border-red-600 bg-red-600"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {active && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="report-job-note"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    Mô tả chi tiết{" "}
                    {reason === "Khác" ? (
                      <span className="text-red-500">*</span>
                    ) : (
                      <span className="font-normal text-slate-400">
                        (Không bắt buộc)
                      </span>
                    )}
                  </label>
                  <textarea
                    id="report-job-note"
                    rows={3}
                    maxLength={800}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="VD: Nhà tuyển dụng yêu cầu đóng 200k tiền đồng phục trước khi đi làm..."
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-xs sm:text-sm resize-y"
                  />
                </div>

                <div>
                  <label
                    htmlFor="report-job-contact"
                    className="block text-xs font-bold text-slate-700 mb-1.5"
                  >
                    SĐT / Zalo của bạn{" "}
                    <span className="font-normal text-slate-400">
                      (Không bắt buộc - để Admin đối chiếu nếu cần)
                    </span>
                  </label>
                  <input
                    id="report-job-contact"
                    type="text"
                    maxLength={100}
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    placeholder="VD: 0905xxxxxx"
                    className="w-full px-3.5 py-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-xs sm:text-sm min-h-[44px]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-red-600 hover:bg-red-700 disabled:opacity-65 text-white font-bold text-sm transition-colors cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Đang gửi báo cáo...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Gửi báo cáo cho Admin</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
