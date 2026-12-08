"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  X,
  CheckCircle2,
  Send,
  User,
  Phone,
  GraduationCap,
  Clock,
  MessageCircle,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { UNIVERSITIES, type Job } from "@/data/mockJobs";
import { useStudentApp } from "@/components/StudentAppProvider";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  buildSubmissionFingerprint,
  checkClientRateLimit,
  recordClientSubmission,
} from "@/lib/antiSpam";
import {
  formatJobCode,
  normalizePhoneDigits,
  normalizeScreeningQuestions,
} from "@/lib/format";

interface QuickApplyModalProps {
  job: Job;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickApplyModal({
  job,
  isOpen,
  onClose,
}: QuickApplyModalProps) {
  const { studentProfile, saveStudentProfile, authUser } = useStudentApp();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [school, setSchool] = useState("");
  const [availableHours, setAvailableHours] = useState("");
  const [screeningAnswers, setScreeningAnswers] = useState<
    Record<string, "Có" | "Không">
  >({});
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  const [isNameFromAuth, setIsNameFromAuth] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedAt, setSubmittedAt] = useState("");
  const wasOpenRef = useRef(false);

  const jobCode = formatJobCode(job.job_code, job.id);
  const screeningQuestions = normalizeScreeningQuestions(job.screening_questions);

  // Pre-fill from localStorage only when Bottom Sheet transitions from closed -> open
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setIsSubmitted(false);
      setError("");
      setScreeningAnswers({});

      if (studentProfile && studentProfile.fullName) {
        setFullName(studentProfile.fullName);
        setPhone(studentProfile.phone);
        setSchool(studentProfile.school);
        setAvailableHours(studentProfile.availableHours);
        setIsAutoFilled(true);
        setIsNameFromAuth(false);
      } else if (authUser && authUser.fullName) {
        setFullName((prev) => prev || authUser.fullName);
        setIsAutoFilled(false);
        setIsNameFromAuth(true);
      } else {
        setIsAutoFilled(false);
        setIsNameFromAuth(false);
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, studentProfile, authUser]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setError("");
    onClose();
  };

  const toggleQuickShift = (shiftLabel: string) => {
    if (availableHours.includes(shiftLabel)) return;
    setAvailableHours((prev) =>
      prev.trim() ? `${prev.trim()}, ${shiftLabel}` : shiftLabel
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      setError("Vui lòng nhập họ và tên của bạn.");
      return;
    }
    const cleanPhone = normalizePhoneDigits(phone);
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setError("Vui lòng nhập số điện thoại / Zalo hợp lệ (VD: 0905123456).");
      return;
    }
    if (!school.trim()) {
      setError("Vui lòng chọn hoặc nhập trường bạn đang theo học.");
      return;
    }
    if (!availableHours.trim()) {
      setError("Vui lòng chọn hoặc nhập ca rảnh bạn có thể làm.");
      return;
    }
    if (screeningQuestions.length > 0) {
      const missingAnswer = screeningQuestions.some(
        (q) => !screeningAnswers[q]
      );
      if (missingAnswer) {
        setError(
          "Vui lòng chạm chọn [Có] hoặc [Không] cho câu hỏi sàng lọc nhanh bên dưới."
        );
        return;
      }
    }

    if (!isSupabaseConfigured()) {
      setError("Chưa cấu hình kết nối Supabase.");
      return;
    }

    const fingerprint = buildSubmissionFingerprint([job.id, cleanPhone]);
    const rate = checkClientRateLimit("application", fingerprint);
    if (!rate.allowed) {
      setError(
        rate.isDuplicate
          ? `Bạn vừa ứng tuyển tin này rồi. Vui lòng đợi ${rate.retryAfterSeconds} giây.`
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
          type: "application",
          website: honeypot,
          data: {
            job_id: job.id,
            student_name: fullName.trim(),
            student_phone: cleanPhone,
            university: school.trim(),
            available_time: availableHours.trim(),
            screening_answers: screeningAnswers,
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
            "Không thể gửi hồ sơ lúc này. Vui lòng thử lại hoặc nhắn Zalo trực tiếp cho nhà tuyển dụng."
        );
        return;
      }

      recordClientSubmission("application", fingerprint);
      saveStudentProfile({
        fullName: fullName.trim(),
        phone: cleanPhone,
        school: school.trim(),
        availableHours: availableHours.trim(),
      });

      const formattedTime = new Intl.DateTimeFormat("vi-VN", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour12: false,
      }).format(new Date());
      setSubmittedAt(formattedTime);
      setIsSubmitted(true);
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng kiểm tra Internet và thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={handleResetAndClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-apply-title"
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border-t sm:border border-[#E2E8F0] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden flex justify-center pt-2.5">
          <div className="w-10 h-1.5 rounded-full bg-slate-200" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-3 px-5 pt-3.5 pb-3.5 border-b border-slate-100">
          <div className="min-w-0">
            <h2
              id="quick-apply-title"
              className="text-lg font-extrabold text-[#0D47A1]"
            >
              {isSubmitted ? "Gửi hồ sơ thành công!" : "Ứng tuyển 1 chạm"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 truncate mt-0.5">
              {job.title} •{" "}
              <span className="font-semibold text-slate-700">
                {job.company_name}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 transition-colors shrink-0"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-6 text-center pb-safe">
            <div className="w-16 h-16 rounded-full bg-green-50 text-[#16A34A] flex items-center justify-center mx-auto mb-3.5 border border-green-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Đã gửi thông tin đến {job.company_name}!
            </h3>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Hồ sơ của <span className="font-semibold text-slate-900">{fullName}</span>{" "}
              đã được lưu vào hệ thống và ghi nhớ trên thiết bị cho các lần ứng tuyển tiếp theo.
            </p>

            <div className="mt-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-left space-y-2 text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Mã tin</span>
                <span className="font-extrabold text-[#0D47A1] bg-[#EFF6FF] px-2 py-0.5 rounded-md">
                  {jobCode}
                </span>
              </div>
              <div className="flex items-start justify-between gap-3">
                <span className="text-slate-500 shrink-0">Công việc</span>
                <span className="font-bold text-slate-900 text-right line-clamp-2">
                  {job.title}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Thời gian nộp</span>
                <span className="font-semibold text-slate-700">
                  {submittedAt || "Vừa xong"}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                <span className="text-slate-500">Trạng thái</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#0D47A1]">
                  Đã gửi
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/don-cua-toi"
                onClick={handleResetAndClose}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm px-4 py-3 rounded-2xl transition-colors"
              >
                Xem trạng thái đơn của tôi →
              </Link>
              <a
                href={`https://zalo.me/${job.zalo_phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 border-2 border-[#0D47A1] bg-white text-[#0D47A1] font-bold text-sm px-4 py-3 rounded-2xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Nhắn Zalo luôn
              </a>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="quick-apply-website">Website</label>
              <input
                id="quick-apply-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>
            {isAutoFilled && (
              <div className="flex items-start gap-2 p-3 rounded-2xl bg-green-50 border border-green-200/80 text-xs font-semibold text-[#16A34A]">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Đã điền sẵn thông tin đã lưu của bạn. Chỉ cần bấm{" "}
                  <strong>Gửi hồ sơ ngay</strong>!
                </span>
              </div>
            )}

            {!isAutoFilled && isNameFromAuth && (
              <div className="flex items-start gap-2 p-3 rounded-2xl bg-[#EFF6FF] border border-blue-200/80 text-xs font-semibold text-[#0D47A1]">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Đã tự điền <strong>Họ tên</strong> từ tài khoản Google của
                  bạn.
                </span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="apply-fullname"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Họ tên <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="apply-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apply-phone"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                SĐT / Zalo <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="apply-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0905 123 456"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="apply-school"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Trường đang học <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="apply-school"
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="Chạm chọn trường hoặc tự nhập..."
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap mt-2">
                {UNIVERSITIES.map((uni) => (
                  <button
                    key={uni}
                    type="button"
                    onClick={() => setSchool(uni)}
                    className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      school === uni
                        ? "bg-[#0D47A1] text-white"
                        : "bg-[#EFF6FF] hover:bg-blue-100 text-[#1565C0]"
                    }`}
                  >
                    {uni}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="apply-hours"
                className="block text-xs font-bold text-slate-700 mb-1.5"
              >
                Ca rảnh <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  id="apply-hours"
                  type="text"
                  value={availableHours}
                  onChange={(e) => setAvailableHours(e.target.value)}
                  placeholder="VD: Ca tối 18h-22h, Rảnh cuối tuần"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                />
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:flex-wrap mt-2">
                {job.shifts.map((shift) => (
                  <button
                    key={shift}
                    type="button"
                    onClick={() => toggleQuickShift(shift)}
                    className="min-h-[44px] px-3.5 rounded-xl bg-orange-50 hover:bg-orange-100 text-[#F58220] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                  >
                    + {shift}
                  </button>
                ))}
              </div>
            </div>

            {screeningQuestions.length > 0 && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#0D47A1]">
                  <HelpCircle className="w-4 h-4 shrink-0" />
                  <span>Câu hỏi nhanh từ nhà tuyển dụng (chạm chọn):</span>
                </div>

                <div className="space-y-3">
                  {screeningQuestions.map((question, index) => {
                    const answer = screeningAnswers[question];
                    return (
                      <div key={`${question}-${index}`} className="space-y-1.5">
                        <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                          {index + 1}. {question}{" "}
                          <span className="text-red-500">*</span>
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setScreeningAnswers((prev) => ({
                                ...prev,
                                [question]: "Có",
                              }))
                            }
                            aria-pressed={answer === "Có"}
                            className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                              answer === "Có"
                                ? "bg-[#16A34A] border-[#16A34A] text-white shadow-sm"
                                : "bg-white border-[#E2E8F0] text-slate-700 hover:border-[#16A34A]"
                            }`}
                          >
                            Có
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setScreeningAnswers((prev) => ({
                                ...prev,
                                [question]: "Không",
                              }))
                            }
                            aria-pressed={answer === "Không"}
                            className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer ${
                              answer === "Không"
                                ? "bg-slate-800 border-slate-800 text-white shadow-sm"
                                : "bg-white border-[#E2E8F0] text-slate-700 hover:border-slate-400"
                            }`}
                          >
                            Không
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2 pb-safe">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-70 active:scale-[0.99] text-white font-bold text-sm sm:text-base py-3.5 px-5 rounded-2xl transition-all cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting ? "Đang gửi hồ sơ..." : "Gửi hồ sơ ngay"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
