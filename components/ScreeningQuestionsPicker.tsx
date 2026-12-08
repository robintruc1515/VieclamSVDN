"use client";

import { useState } from "react";
import { Check, HelpCircle, Plus, X } from "lucide-react";
import { SUGGESTED_SCREENING_QUESTIONS } from "@/lib/format";

interface ScreeningQuestionsPickerProps {
  value: string[];
  onChange: (questions: string[]) => void;
  compact?: boolean;
}

export default function ScreeningQuestionsPicker({
  value,
  onChange,
  compact = false,
}: ScreeningQuestionsPickerProps) {
  const [customQuestion, setCustomQuestion] = useState("");
  const isAtLimit = value.length >= 3;

  const toggleSuggested = (question: string) => {
    if (value.includes(question)) {
      onChange(value.filter((q) => q !== question));
      return;
    }
    if (isAtLimit) return;
    onChange([...value, question]);
  };

  const handleAddCustom = () => {
    const trimmed = customQuestion.trim();
    if (!trimmed || isAtLimit) return;
    if (value.some((q) => q.toLowerCase() === trimmed.toLowerCase())) {
      setCustomQuestion("");
      return;
    }
    onChange([...value, trimmed]);
    setCustomQuestion("");
  };

  const removeQuestion = (index: number) => {
    onChange(value.filter((_, idx) => idx !== index));
  };

  return (
    <div
      className={`rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] ${
        compact ? "p-3 space-y-2.5" : "p-3.5 sm:p-4 space-y-3"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#0D47A1] shrink-0" />
          <span className="text-xs sm:text-sm font-bold text-slate-800">
            Câu hỏi sàng lọc nhanh (tối đa 3 câu)
          </span>
        </div>
        <span className="text-[11px] font-bold text-[#0D47A1] bg-[#EFF6FF] px-2 py-0.5 rounded-full shrink-0">
          {value.length}/3 câu
        </span>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Sinh viên chỉ cần chạm <strong>Có / Không</strong> trong 3 giây khi ứng tuyển. Chọn gợi ý bên dưới hoặc tự thêm câu hỏi:
      </p>

      {/* 1-tap suggested questions */}
      <div className="flex flex-wrap gap-1.5">
        {SUGGESTED_SCREENING_QUESTIONS.map((q) => {
          const selected = value.includes(q);
          const disabled = !selected && isAtLimit;
          return (
            <button
              key={q}
              type="button"
              disabled={disabled}
              onClick={() => toggleSuggested(q)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 text-left transition-colors cursor-pointer ${
                selected
                  ? "bg-[#0D47A1] text-white"
                  : disabled
                    ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                    : "bg-white hover:bg-[#EFF6FF] text-slate-700 border border-[#E2E8F0]"
              }`}
            >
              {selected ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Plus className="w-3.5 h-3.5 shrink-0 text-[#0D47A1]" />
              )}
              <span>{q}</span>
            </button>
          );
        })}
      </div>

      {/* Custom short question input */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={customQuestion}
          disabled={isAtLimit}
          maxLength={140}
          onChange={(e) => setCustomQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              handleAddCustom();
            }
          }}
          placeholder={
            isAtLimit
              ? "Đã đạt tối đa 3 câu hỏi sàng lọc"
              : "Hoặc tự nhập câu hỏi Có/Không ngắn..."
          }
          className="flex-1 min-h-[42px] px-3 py-2 rounded-xl border border-[#E2E8F0] bg-white focus:border-[#0D47A1] disabled:bg-slate-100 outline-none text-xs sm:text-sm"
        />
        <button
          type="button"
          disabled={isAtLimit || !customQuestion.trim()}
          onClick={handleAddCustom}
          className="min-h-[42px] px-3.5 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-45 text-white font-bold text-xs inline-flex items-center gap-1 shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm</span>
        </button>
      </div>

      {/* Selected list preview */}
      {value.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {value.map((q, idx) => (
            <div
              key={`${q}-${idx}`}
              className="flex items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs text-slate-800"
            >
              <span className="font-medium leading-snug">
                <strong className="text-[#0D47A1]">Câu {idx + 1}:</strong> {q}
              </span>
              <button
                type="button"
                onClick={() => removeQuestion(idx)}
                aria-label={`Xóa câu hỏi ${idx + 1}`}
                className="w-7 h-7 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
