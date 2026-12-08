"use client";

import Link from "next/link";
import {
  Briefcase,
  MapPin,
  CircleDollarSign,
  Bookmark,
  BadgeCheck,
  Flame,
  CalendarClock,
  Eye,
  Hash,
} from "lucide-react";
import type { Job } from "@/data/mockJobs";
import BrandLogo from "@/components/BrandLogo";
import { useStudentApp } from "@/components/StudentAppProvider";
import {
  formatDeadlineDate,
  formatJobCode,
  getDaysUntilDeadline,
  isDeadlineExpired,
} from "@/lib/format";

interface JobCardProps {
  job: Job;
}

function getCompactShiftLabel(job: Job): string {
  if (job.shifts.includes("Ca tối")) return "Ca tối 18h-22h";
  if (job.shifts.includes("Xoay ca/Linh hoạt")) return "Xoay ca linh hoạt";
  if (job.shifts.includes("Thời vụ/Sự kiện")) return "Thời vụ cuối tuần";
  if (job.shifts.includes("Ca sáng")) return "Ca sáng 8h-12h";
  return job.shifts[0] || job.work_type;
}

function getCompactTimeLabel(postedAt: string): string {
  return postedAt.replace(/^Đăng\s+/i, "");
}

export default function JobCard({ job }: JobCardProps) {
  const { isJobSaved, toggleSaveJob } = useStudentApp();
  const isSaved = isJobSaved(job.id);

  const jobCode = formatJobCode(job.job_code, job.id);
  const deadlineLabel = formatDeadlineDate(job.deadline);
  const expired = isDeadlineExpired(job.deadline);
  const daysLeft = getDaysUntilDeadline(job.deadline);
  const isExpiringSoon = !expired && daysLeft !== null && daysLeft <= 3;
  const viewsCount = job.views_count ?? 0;

  return (
    <>
      {/* ================= MOBILE APP-LIKE MINIMALIST CARD (< md) ================= */}
      <article
        className={`md:hidden bg-white rounded-2xl border p-4 transition-colors ${
          expired ? "border-[#E2E8F0] opacity-85" : "border-[#E2E8F0]"
        }`}
      >
        {/* Row 1: 44x44 Square Logo | Title + Company + Verified | 1-Tap Bookmark */}
        <div className="flex items-start gap-3">
          <Link
            href={`/viec-lam/${job.id}`}
            aria-label={`Xem chi tiết ${job.title}`}
            className="shrink-0"
          >
            <BrandLogo
              brand={job.brand_key}
              companyName={job.company_name}
              variant="square"
              size="sm"
            />
          </Link>

          <div className="flex-1 min-w-0">
            <Link
              href={`/viec-lam/${job.id}`}
              className="block text-[15px] font-bold text-slate-900 leading-snug line-clamp-2"
            >
              {job.title}
            </Link>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-600 truncate max-w-[180px]">
                {job.company_name}
              </span>
              {job.is_verified && (
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
                  aria-label="Đã xác thực"
                />
              )}
              {job.is_vip && !expired && (
                <span className="inline-flex items-center gap-0.5 bg-orange-50 text-[#F58220] text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                  <Flame className="w-2.5 h-2.5 fill-current" />
                  Gấp
                </span>
              )}
              {expired && (
                <span className="inline-flex items-center bg-slate-100 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded-md">
                  Hết hạn
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSaveJob(job.id)}
            aria-label={isSaved ? "Bỏ lưu tin" : "Lưu tin"}
            aria-pressed={isSaved}
            className={`w-11 h-11 min-w-[44px] min-h-[44px] -mr-2 -mt-1.5 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
              isSaved
                ? "text-[#0D47A1] bg-[#EFF6FF]"
                : "text-slate-400 active:bg-slate-100"
            }`}
          >
            <Bookmark
              className={`w-5 h-5 ${isSaved ? "fill-[#0D47A1]" : ""}`}
            />
          </button>
        </div>

        {/* Row 2: Neutral Soft Tags (District, Shift, Near University) */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-600 bg-[#F8FAFC] border border-[#E2E8F0]/80 px-2.5 py-1 rounded-lg">
            {job.district}
          </span>
          <span className="text-xs font-medium text-slate-600 bg-[#F8FAFC] border border-[#E2E8F0]/80 px-2.5 py-1 rounded-lg">
            {getCompactShiftLabel(job)}
          </span>
          {job.near_university !== "Khác" && (
            <span className="text-xs font-medium text-slate-600 bg-[#F8FAFC] border border-[#E2E8F0]/80 px-2.5 py-1 rounded-lg">
              Gần {job.near_university}
            </span>
          )}
        </div>

        {/* Row 2.5: Compact Code + Deadline + Views */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
            <Hash className="w-3 h-3 text-slate-400" />
            <span>Mã tin: {jobCode}</span>
          </span>
          {deadlineLabel && (
            <span
              className={`inline-flex items-center gap-1 ${
                expired
                  ? "text-red-500 font-semibold"
                  : isExpiringSoon
                    ? "text-[#EA580C] font-semibold"
                    : "text-slate-500"
              }`}
            >
              <CalendarClock className="w-3 h-3 shrink-0" />
              <span>Hạn nộp: {deadlineLabel}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Eye className="w-3 h-3 shrink-0" />
            <span>{viewsCount.toLocaleString("vi-VN")} lượt xem</span>
          </span>
        </div>

        {/* Row 3: Card Footer — Prominent Salary | Time + "Xem & Ứng tuyển" */}
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <span className="text-[15px] font-extrabold text-[#F58220] leading-tight">
            {job.salary}
          </span>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11px] text-slate-400 font-medium">
              {getCompactTimeLabel(job.posted_at)}
            </span>
            <Link
              href={`/viec-lam/${job.id}`}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#EFF6FF] active:bg-[#0D47A1] text-[#0D47A1] active:text-white font-bold text-xs inline-flex items-center justify-center transition-colors whitespace-nowrap"
            >
              Xem & Ứng tuyển
            </Link>
          </div>
        </div>
      </article>

      {/* ================= DESKTOP PORTAL CARD (>= md) ================= */}
      <article
        className={`hidden md:block bg-white rounded-xl border border-[#E2E8F0] p-4 shadow-card hover:shadow-md hover:border-[#1565C0]/45 transition-all ${
          expired ? "opacity-85" : ""
        }`}
      >
        <div className="flex items-start gap-4">
          <Link
            href={`/viec-lam/${job.id}`}
            aria-label={`Xem chi tiết ${job.title} tại ${job.company_name}`}
            className="shrink-0"
          >
            <BrandLogo
              brand={job.brand_key}
              companyName={job.company_name}
              variant="square"
              size="md"
            />
          </Link>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/viec-lam/${job.id}`}
                className="text-base font-bold text-slate-900 hover:text-[#0D47A1] transition-colors leading-snug line-clamp-1"
              >
                {job.title}
              </Link>
              {job.is_vip && !expired && (
                <span className="inline-flex items-center gap-0.5 bg-orange-50 text-[#F58220] border border-orange-200/80 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md shrink-0">
                  <Flame className="w-2.5 h-2.5 fill-current" />
                  VIP
                </span>
              )}
              {expired && (
                <span className="inline-flex items-center bg-slate-100 text-slate-500 text-[10px] font-bold px-1.5 py-0.5 rounded-md shrink-0">
                  Hết hạn
                </span>
              )}
            </div>

            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-[#1565C0] truncate">
                {job.company_name}
              </span>
              {job.is_verified && (
                <BadgeCheck
                  className="w-3.5 h-3.5 text-[#16A34A] shrink-0"
                  aria-label="Nhà tuyển dụng đã xác thực"
                />
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{job.work_type}</span>
              </span>

              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{job.district}, Đà Nẵng</span>
              </span>

              <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                <CircleDollarSign className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{job.salary}</span>
              </span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1 text-slate-600 font-semibold">
                <Hash className="w-3 h-3 text-slate-400 shrink-0" />
                <span>Mã tin: {jobCode}</span>
              </span>

              {deadlineLabel && (
                <span
                  className={`inline-flex items-center gap-1 ${
                    expired
                      ? "text-red-500 font-semibold"
                      : isExpiringSoon
                        ? "text-[#EA580C] font-semibold"
                        : "text-slate-500"
                  }`}
                >
                  <CalendarClock className="w-3 h-3 shrink-0" />
                  <span>Hạn nộp: {deadlineLabel}</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 text-slate-400">
                <Eye className="w-3 h-3 shrink-0" />
                <span>{viewsCount.toLocaleString("vi-VN")} lượt xem</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end justify-between self-stretch shrink-0 pl-2">
            <span className="text-xs font-medium text-[#F58220] whitespace-nowrap">
              {job.posted_at}
            </span>

            <div className="flex items-center gap-2 mt-3">
              <Link
                href={`/viec-lam/${job.id}`}
                className="inline-flex items-center justify-center rounded-lg bg-[#0D47A1] hover:bg-[#0A3A82] active:scale-[0.98] text-white font-semibold text-xs px-4 py-2.5 transition-all min-h-[44px] whitespace-nowrap shadow-sm"
              >
                Ứng tuyển ngay
              </Link>

              <button
                type="button"
                onClick={() => toggleSaveJob(job.id)}
                aria-label={isSaved ? "Bỏ lưu việc làm" : "Lưu việc làm"}
                aria-pressed={isSaved}
                className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                  isSaved
                    ? "border-[#0D47A1] bg-[#EFF6FF] text-[#0D47A1]"
                    : "border-slate-200 hover:border-[#1565C0] text-slate-500 hover:text-[#0D47A1]"
                }`}
              >
                <Bookmark
                  className={`w-4 h-4 ${isSaved ? "fill-[#0D47A1]" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
