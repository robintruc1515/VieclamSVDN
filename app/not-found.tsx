import Link from "next/link";
import { SearchX, ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-8 shadow-card">
        <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center mx-auto mb-4">
          <SearchX className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-900">
          Không tìm thấy trang hoặc tin tuyển dụng
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Tin tuyển dụng này có thể đã đủ người hoặc đường dẫn đã thay đổi.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-2 bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm px-5 py-3 rounded-xl transition-colors min-h-[46px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay về Trang chủ tìm việc
        </Link>
      </div>
    </div>
  );
}
