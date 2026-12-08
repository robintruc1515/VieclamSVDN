"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Briefcase,
  MapPin,
  GraduationCap,
  CircleDollarSign,
  Clock,
  CalendarClock,
  Phone,
  FileText,
  Send,
  CheckCircle2,
  ShieldCheck,
  PlusCircle,
  LayoutGrid,
  Sparkles,
} from "lucide-react";
import {
  DISTRICTS,
  POST_JOB_UNIVERSITIES,
  SHIFTS,
  JOB_CATEGORIES,
  type District,
  type UniversityOption,
  type ShiftType,
  type JobCategory,
} from "@/data/mockJobs";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import {
  buildSubmissionFingerprint,
  checkClientRateLimit,
  recordClientSubmission,
} from "@/lib/antiSpam";
import {
  formatDeadlineDate,
  getDefaultDeadlineDateString,
  getTodayVnDateString,
  normalizeScreeningQuestions,
} from "@/lib/format";
import ScreeningQuestionsPicker from "@/components/ScreeningQuestionsPicker";

export default function PostJobPage() {
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [category, setCategory] = useState<JobCategory>("Part-time");
  const [district, setDistrict] = useState<District>("Hải Châu");
  const [nearUniversity, setNearUniversity] =
    useState<UniversityOption>("ĐH Kinh Tế");
  const [salary, setSalary] = useState("");
  const [selectedShifts, setSelectedShifts] = useState<ShiftType[]>([
    "Xoay ca/Linh hoạt",
  ]);
  const [address, setAddress] = useState("");
  const [deadline, setDeadline] = useState("");
  const [zaloPhone, setZaloPhone] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [screeningQuestions, setScreeningQuestions] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const toggleShift = (shift: ShiftType) => {
    setSelectedShifts((prev) =>
      prev.includes(shift)
        ? prev.filter((item) => item !== shift)
        : [...prev, shift]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!companyName.trim()) {
      setError("Vui lòng nhập tên doanh nghiệp / cửa hàng / quán.");
      return;
    }
    if (!jobTitle.trim()) {
      setError("Vui lòng nhập vị trí cần tuyển dụng.");
      return;
    }
    if (!salary.trim()) {
      setError("Vui lòng nhập mức lương (VD: 25.000đ/giờ).");
      return;
    }
    if (selectedShifts.length === 0) {
      setError("Vui lòng chọn ít nhất 1 ca làm việc.");
      return;
    }
    if (!address.trim()) {
      setError("Vui lòng nhập địa chỉ làm việc cụ thể tại Đà Nẵng.");
      return;
    }
    const cleanPhone = zaloPhone.replace(/\s+/g, "");
    if (!/^(0|\+84)\d{8,10}$/.test(cleanPhone)) {
      setError("Vui lòng nhập số điện thoại Zalo hợp lệ (VD: 0905123456).");
      return;
    }
    if (!description.trim()) {
      setError("Vui lòng nhập mô tả công việc.");
      return;
    }

    if (!isSupabaseConfigured()) {
      setError("Chưa cấu hình kết nối Supabase trong .env.local.");
      return;
    }

    const fingerprint = buildSubmissionFingerprint([
      companyName,
      jobTitle,
      cleanPhone,
    ]);
    const rate = checkClientRateLimit("job", fingerprint);
    if (!rate.allowed) {
      setError(
        rate.isDuplicate
          ? `Tin tuyển dụng này vừa được gửi trước đó. Vui lòng đợi ${rate.retryAfterSeconds} giây.`
          : `Bạn vừa gửi một tin khác. Vui lòng đợi ${rate.retryAfterSeconds} giây rồi thử lại.`
      );
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const cleanQuestions = normalizeScreeningQuestions(screeningQuestions);
      const res = await fetch("/api/public/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "job",
          website: honeypot,
          data: {
            title: jobTitle.trim(),
            company_name: companyName.trim(),
            category,
            district,
            near_university: nearUniversity,
            salary_text: salary.trim(),
            shifts: selectedShifts,
            address: address.trim(),
            description: description.trim(),
            requirements: requirements.trim(),
            zalo_phone: cleanPhone,
            ...(deadline ? { deadline } : {}),
            ...(cleanQuestions.length > 0
              ? { screening_questions: cleanQuestions }
              : {}),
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
            "Không thể gửi tin tuyển dụng lúc này. Vui lòng kiểm tra thông tin và thử lại."
        );
        return;
      }

      recordClientSubmission("job", fingerprint);
      setIsSubmitted(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng kiểm tra Internet và thử lại.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePostAnother = () => {
    setCompanyName("");
    setJobTitle("");
    setSalary("");
    setSelectedShifts(["Xoay ca/Linh hoạt"]);
    setAddress("");
    setDeadline("");
    setZaloPhone("");
    setDescription("");
    setRequirements("");
    setScreeningQuestions([]);
    setError("");
    setIsSubmitted(false);
  };

  return (
    <div className="pb-6 md:pb-12 bg-[#F8FAFC]">
      {/* Desktop Royal Blue Banner (>= md) */}
      <div className="hidden md:block bg-gradient-to-r from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-blue-100 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </Link>
          <h1 className="text-2xl font-black uppercase tracking-tight">
            ĐĂNG TIN TUYỂN DỤNG{" "}
            <span className="text-[#F58220]">SINH VIÊN ĐÀ NẴNG</span>
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            Kết nối nhanh chóng với hàng ngàn sinh viên năng động từ các trường Đại học, Cao đẳng tại Đà Nẵng.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 md:pt-6">
        {/* Compact Minimalist Mobile Title (< md) */}
        <div className="md:hidden mb-3.5">
          <h1 className="text-lg font-extrabold text-slate-900">
            Đăng tin tuyển dụng miễn phí
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Duyệt nhanh trong 2 giờ • Tiếp cận sinh viên toàn Đà Nẵng
          </p>
        </div>

        {isSubmitted ? (
          <div className="bg-white rounded-2xl border border-green-200 p-6 sm:p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-green-50 text-[#16A34A] border border-green-200 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="inline-flex items-center gap-1 bg-green-50 text-[#16A34A] text-xs font-bold px-3 py-1 rounded-full mb-3">
              Đã lưu vào hệ thống chờ duyệt
            </span>

            <h2 className="text-base sm:text-xl font-extrabold text-slate-900 leading-relaxed max-w-lg mx-auto">
              Cảm ơn bạn! Tin tuyển dụng đã được gửi và đang chờ quản trị viên duyệt trong vòng 2 giờ.
            </h2>

            <div className="mt-5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] text-left text-xs sm:text-sm space-y-1.5">
              <p className="font-bold text-[#0D47A1] text-sm sm:text-base">
                {jobTitle} — {companyName}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">Danh mục:</span>{" "}
                {category} • Quận {district} (
                {nearUniversity === "Khác"
                  ? "Khu vực khác"
                  : `Gần ${nearUniversity}`}
                )
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">Mức lương:</span>{" "}
                <span className="text-[#F58220] font-bold">{salary}</span>
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">Ca làm:</span>{" "}
                {selectedShifts.join(", ")}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">Zalo liên hệ:</span>{" "}
                {zaloPhone}
              </p>
              <p className="text-slate-600">
                <span className="font-semibold text-slate-700">Hạn nộp hồ sơ:</span>{" "}
                {deadline
                  ? formatDeadlineDate(deadline)
                  : `Mặc định 14 ngày (${formatDeadlineDate(getDefaultDeadlineDateString(14))})`}
              </p>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={handlePostAnother}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 bg-[#F58220] hover:bg-[#EA580C] text-white font-bold text-sm px-5 py-3 rounded-2xl transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                Đăng thêm tin khác
              </button>
              <Link
                href="/"
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-semibold text-sm px-5 py-3 rounded-2xl transition-colors"
              >
                Về trang chủ xem tin
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-7">
            <div className="hidden md:flex pb-4 border-b border-slate-100 items-center justify-between gap-2">
              <span className="text-base font-extrabold text-[#0D47A1]">
                Thông tin tin tuyển dụng
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" />
                Miễn phí đăng tin cơ bản
              </span>
            </div>

            <form onSubmit={handleSubmit} className="md:mt-5 space-y-4">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="post-job-website">Website</label>
                <input
                  id="post-job-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>
              {error && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs sm:text-sm font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="post-company"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    Tên quán / doanh nghiệp <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="post-company"
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="VD: Tiệm Cà Phê Mơ Màng"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="post-category"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    Danh mục việc làm <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <LayoutGrid className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="post-category"
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as JobCategory)
                      }
                      className="w-full pl-10 pr-8 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm font-medium text-slate-800 min-h-[46px]"
                    >
                      {JOB_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="post-title"
                  className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  Vị trí cần tuyển <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Briefcase className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="post-title"
                    type="text"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="VD: Nhân viên phục vụ ca tối"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="post-district"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    Quận tại Đà Nẵng <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="post-district"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value as District)}
                      className="w-full pl-10 pr-8 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm font-medium text-slate-800 min-h-[46px]"
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          Quận {d}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="post-university"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    Trường Đại học gần nhất <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      id="post-university"
                      value={nearUniversity}
                      onChange={(e) =>
                        setNearUniversity(e.target.value as UniversityOption)
                      }
                      className="w-full pl-10 pr-8 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm font-medium text-slate-800 min-h-[46px]"
                    >
                      {POST_JOB_UNIVERSITIES.map((uni) => (
                        <option key={uni} value={uni}>
                          {uni === "Khác" ? "Khu vực khác" : `Gần ${uni}`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="post-salary"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    Mức lương <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <CircleDollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="post-salary"
                      type="text"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      placeholder="VD: 25.000đ/giờ"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="post-zalo"
                    className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                  >
                    SĐT Zalo liên hệ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="post-zalo"
                      type="tel"
                      inputMode="tel"
                      value={zaloPhone}
                      onChange={(e) => setZaloPhone(e.target.value)}
                      placeholder="VD: 0905123456"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5">
                  Chọn ca làm <span className="text-red-500">*</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {SHIFTS.map((shift) => {
                    const checked = selectedShifts.includes(shift);
                    return (
                      <button
                        key={shift}
                        type="button"
                        onClick={() => toggleShift(shift)}
                        aria-pressed={checked}
                        className={`min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                          checked
                            ? "bg-[#0D47A1] text-white"
                            : "bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 border border-[#E2E8F0]"
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{shift}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="post-address"
                  className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  Địa chỉ chi tiết <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="post-address"
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="VD: 45 Châu Thị Vĩnh Tế, Ngũ Hành Sơn"
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="post-deadline"
                  className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  Hạn nộp hồ sơ (không bắt buộc)
                </label>
                <div className="relative">
                  <CalendarClock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="post-deadline"
                    type="date"
                    min={getTodayVnDateString()}
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm min-h-[46px]"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Nếu để trống, hệ thống tự động đặt hạn nộp mặc định là 14 ngày sau ngày đăng.
                </p>
              </div>

              <div>
                <label
                  htmlFor="post-description"
                  className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  Mô tả công việc & quyền lợi <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <textarea
                    id="post-description"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Khung giờ làm, công việc cụ thể, chế độ bao ăn/thưởng chuyên cần..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="post-requirements"
                  className="block text-xs sm:text-sm font-bold text-slate-800 mb-1.5"
                >
                  Yêu cầu ứng viên (không bắt buộc)
                </label>
                <div className="relative">
                  <Sparkles className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <textarea
                    id="post-requirements"
                    rows={3}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="VD: Nhanh nhẹn, trung thực, làm tối thiểu 4 buổi/tuần..."
                    className="w-full pl-10 pr-4 py-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm leading-relaxed"
                  />
                </div>
              </div>

              <ScreeningQuestionsPicker
                value={screeningQuestions}
                onChange={setScreeningQuestions}
              />

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 bg-[#F58220] hover:bg-[#EA580C] disabled:opacity-70 active:scale-[0.99] text-white font-bold text-sm sm:text-base py-3.5 px-6 rounded-2xl transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {isSubmitting ? "Đang gửi tin..." : "Gửi tin chờ duyệt"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
