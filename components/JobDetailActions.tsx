"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, MessageCircle, Send } from "lucide-react";
import type { Job } from "@/data/mockJobs";
import QuickApplyModal from "@/components/QuickApplyModal";
import { useStudentApp } from "@/components/StudentAppProvider";

interface JobDetailActionsProps {
  job: Job;
  mode?: "mobileHeader" | "inline" | "sticky";
}

export default function JobDetailActions({
  job,
  mode = "sticky",
}: JobDetailActionsProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { isJobSaved, toggleSaveJob } = useStudentApp();
  const isSaved = isJobSaved(job.id);

  if (mode === "mobileHeader") {
    return (
      <header className="md:hidden sticky top-0 z-40 h-14 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="h-full px-3 flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] min-w-[44px] px-2 rounded-xl inline-flex items-center gap-1.5 text-sm font-bold text-slate-800 active:bg-slate-100"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Quay lại</span>
          </Link>

          <span className="text-sm font-bold text-slate-900 truncate">
            Chi tiết việc làm
          </span>

          <button
            type="button"
            onClick={() => toggleSaveJob(job.id)}
            aria-label={isSaved ? "Bỏ lưu tin" : "Lưu tin"}
            aria-pressed={isSaved}
            className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-colors ${
              isSaved
                ? "text-[#0D47A1] bg-[#EFF6FF]"
                : "text-slate-500 active:bg-slate-100"
            }`}
          >
            <Bookmark
              className={`w-5 h-5 ${isSaved ? "fill-[#0D47A1]" : ""}`}
            />
          </button>
        </div>
      </header>
    );
  }

  if (mode === "inline") {
    return (
      <>
        <div className="hidden md:flex items-center gap-3 mt-4 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] active:scale-[0.98] text-white font-bold text-sm px-6 py-3 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Ứng tuyển 1 chạm</span>
          </button>

          <a
            href={`https://zalo.me/${job.zalo_phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#0D47A1] bg-white hover:bg-[#EFF6FF] active:scale-[0.98] text-[#0D47A1] font-bold text-sm px-5 py-3 transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Nhắn Zalo</span>
          </a>

          <button
            type="button"
            onClick={() => toggleSaveJob(job.id)}
            aria-pressed={isSaved}
            className={`min-h-[46px] px-4 rounded-xl border inline-flex items-center gap-1.5 text-sm font-semibold transition-colors cursor-pointer ${
              isSaved
                ? "border-[#0D47A1] bg-[#EFF6FF] text-[#0D47A1]"
                : "border-[#E2E8F0] hover:border-[#0D47A1] text-slate-700"
            }`}
          >
            <Bookmark
              className={`w-4 h-4 ${isSaved ? "fill-[#0D47A1]" : ""}`}
            />
            <span>{isSaved ? "Đã lưu" : "Lưu tin"}</span>
          </button>
        </div>

        <QuickApplyModal
          job={job}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      {/* Sticky Bottom Action Bar: Left (white bg, blue border) "Nhắn Zalo" | Right (#0D47A1) "Ứng tuyển 1 chạm" */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 pt-2.5 pb-safe">
          <div className="grid grid-cols-2 gap-3">
            <a
              href={`https://zalo.me/${job.zalo_phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-[#0D47A1] bg-white active:bg-[#EFF6FF] text-[#0D47A1] font-bold text-sm px-3 py-3 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Nhắn Zalo</span>
            </a>

            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0D47A1] hover:bg-[#0A3A82] active:scale-[0.98] text-white font-bold text-sm px-3 py-3 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>Ứng tuyển 1 chạm</span>
            </button>
          </div>
        </div>
      </div>

      <QuickApplyModal
        job={job}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
