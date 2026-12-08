import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import MyApplicationsTracker from "@/components/MyApplicationsTracker";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: `Đơn ứng tuyển của tôi | ${SITE_NAME}`,
  description:
    "Tra cứu nhanh trạng thái hồ sơ ứng tuyển việc làm sinh viên Đà Nẵng theo số điện thoại: Đã gửi, Đã xem, Đã liên hệ hoặc Đã tuyển đủ.",
  alternates: { canonical: "/don-cua-toi" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/don-cua-toi",
    siteName: SITE_NAME,
    title: `Đơn ứng tuyển của tôi | ${SITE_NAME}`,
    description:
      "Theo dõi tiến trình hồ sơ ứng tuyển việc làm thêm Đà Nẵng chỉ bằng số điện thoại của bạn.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `Tra cứu đơn ứng tuyển - ${SITE_NAME}`,
      },
    ],
  },
};

export default function MyApplicationsPage() {
  return (
    <div className="pb-24 md:pb-16 bg-[#F8FAFC]">
      <section className="bg-gradient-to-r from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <Link
            href="/"
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
            <ClipboardList className="w-3.5 h-3.5 text-[#F58220]" />
            <span>THEO DÕI HỒ SƠ 1 CHẠM</span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black tracking-tight">
            Đơn ứng tuyển của tôi
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1 leading-relaxed">
            Kiểm tra tiến trình nhà tuyển dụng xử lý hồ sơ của bạn theo thời gian thực: Đã gửi → Đã xem → Đã liên hệ.
          </p>
        </div>
      </section>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5">
        <MyApplicationsTracker />
      </div>
    </div>
  );
}
