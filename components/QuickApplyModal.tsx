"use client";

import { useEffect, useRef, useState } from "react";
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
} from "lucide-react";
import { UNIVERSITIES, type Job } from "@/data/mockJobs";
import { useStudentApp } from "@/components/StudentAppProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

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
  const { studentProfile, saveStudentProfile } = useStudentApp();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [school, setSchool] = useState("");
  const [availableHours, setAvailableHours] = useState("");
  const [isAutoFilled, setIsAutoFilled] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const wasOpenRef = useRef(false);

  // Pre-fill from localStorage only when Bottom Sheet transitions from closed -> open
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setIsSubmitted(false);
      setError("");

      if (studentProfile && studentProfile.fullName) {
        setFullName(studentProfile.fullName);
        setPhone(studentProfile.phone);
        setSchool(studentProfile.school);
        setAvailableHours(studentProfile.availableHours);
        setIsAutoFilled(true);
      } else {
        setIsAutoFilled(false);
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen, studentProfile]);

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
    const cleanPhone = phone.replace(/\s+/g, "");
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

    if (!isSupabaseConfigured()) {
      setError("Chưa cấu hình kết nối Supabase.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("applications").insert({
        job_id: job.id,
        student_name: fullName.trim(),
        student_phone: phone.trim(),
        university: school.trim(),
        available_time: availableHours.trim(),
      });

      if (insertError) {
        setError(
          "Không thể gửi hồ sơ lúc này. Vui lòng thử lại hoặc nhắn Zalo trực tiếp cho nhà tuyển dụng."
        );
        return;
      }

      saveStudentProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        school: school.trim(),
        availableHours: availableHours.trim(),
      });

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
            <div className="w-16 h-16 rounded-full bg-green-50 text-[#16A34A] flex items-center justify-center mx-auto mb-4 border border-green-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">
              Đã gửi thông tin đến {job.company_name}!
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Hồ sơ của <span className="font-semibold text-slate-900">{fullName}</span>{" "}
              đã được lưu vào hệ thống và ghi nhớ trên thiết bị cho các lần ứng tuyển 1 chạm tiếp theo.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
              <a
                href={`https://zalo.me/${job.zalo_phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 border-2 border-[#0D47A1] bg-white text-[#0D47A1] font-bold text-sm px-4 py-3 rounded-2xl transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Nhắn Zalo luôn
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm px-4 py-3 rounded-2xl transition-colors"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {isAutoFilled && (
              <div className="flex items-start gap-2 p-3 rounded-2xl bg-green-50 border border-green-200/80 text-xs font-semibold text-[#16A34A]">
                <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Đã điền sẵn thông tin đã lưu của bạn. Chỉ cần bấm{" "}
                  <strong>Gửi hồ sơ ngay</strong>!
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
