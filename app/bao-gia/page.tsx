import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Flame,
  Megaphone,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import {
  ADMIN_ZALO_PHONE,
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  getAdminZaloUrl,
} from "@/lib/site";

export const metadata: Metadata = {
  title: `Bảng giá dịch vụ tuyển dụng | ${SITE_NAME}`,
  description:
    "Kết nối nhà tuyển dụng với cộng đồng 100.000+ sinh viên Đà Nẵng. Đăng tin miễn phí, ghim VIP nổi bật và truyền thông trên Group Facebook 100k thành viên.",
  alternates: { canonical: "/bao-gia" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/bao-gia",
    siteName: SITE_NAME,
    title: `Bảng giá dịch vụ tuyển dụng | ${SITE_NAME}`,
    description:
      "Tiếp cận đúng tệp sinh viên Part-time, Thực tập, Thời vụ tại Đà Nẵng qua Website svdanang.vn và cộng đồng 100.000+ sinh viên.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `Bảng giá tuyển dụng - ${SITE_NAME}`,
      },
    ],
  },
};

export default function PricingPage() {
  const adminZaloUrl = getAdminZaloUrl();

  return (
    <div className="pb-24 md:pb-16 bg-[#F8FAFC]">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
          <Link
            href="/"
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white mb-3 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </Link>

          <div className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
            <Users className="w-3.5 h-3.5 text-[#F58220]" />
            <span>Cộng đồng 100.000+ sinh viên Đà Nẵng</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight max-w-3xl">
            Tuyển nhân sự sinh viên nhanh chóng,{" "}
            <span className="text-[#F58220]">đúng người - đúng ca</span>
          </h1>

          <p className="mt-3 text-sm sm:text-base text-blue-100 max-w-2xl leading-relaxed">
            Hệ sinh thái <strong className="text-white">svdanang.vn</strong> kết nối trực tiếp nhà tuyển dụng với cộng đồng{" "}
            <strong className="text-white">100.000+ sinh viên</strong> các trường ĐH Kinh Tế, Bách Khoa, Duy Tân, Sư Phạm, FPT, Ngoại Ngữ — chuyên tệp{" "}
            <strong className="text-white">Part-time, Thực tập, Thời vụ</strong> tại Đà Nẵng.
          </p>

          {/* Channel Strength Highlights */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
              <p className="text-xl sm:text-2xl font-black text-[#F58220]">
                100.000+
              </p>
              <p className="text-xs sm:text-sm text-blue-50 font-semibold mt-0.5">
                Thành viên cộng đồng sinh viên Đà Nẵng đang hoạt động
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
              <p className="text-xl sm:text-2xl font-black text-[#F58220]">
                100% Đúng tệp
              </p>
              <p className="text-xs sm:text-sm text-blue-50 font-semibold mt-0.5">
                Sinh viên tìm việc Part-time, Thực tập, Gia sư & Thời vụ
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
              <p className="text-xl sm:text-2xl font-black text-[#F58220]">
                Nhắn Zalo trực tiếp
              </p>
              <p className="text-xs sm:text-sm text-blue-50 font-semibold mt-0.5">
                Ứng viên liên hệ thẳng chủ quán/HR, không qua trung gian
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pricing Packages */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12">
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0D47A1] bg-[#EFF6FF] border border-blue-200 px-3 py-1 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
            Bảng giá dịch vụ tuyển dụng
          </span>
          <h2 className="mt-2.5 text-xl sm:text-2xl font-black text-slate-900">
            Chọn gói phù hợp nhu cầu tuyển dụng của bạn
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Mức giá minh bạch, linh hoạt theo từng vị trí hoặc theo chuỗi cửa hàng tại Đà Nẵng.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* Package 1: Cơ Bản (Miễn phí) */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Gói 1
              </span>
              <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                Tiết kiệm
              </span>
            </div>

            <h3 className="mt-2 text-lg sm:text-xl font-black text-slate-900">
              Gói Cơ Bản
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Phù hợp quán cafe, shop nhỏ đăng tuyển tiêu chuẩn.
            </p>

            <div className="mt-4 pb-4 border-b border-slate-100">
              <p className="text-3xl font-black text-[#0D47A1]">Miễn phí</p>
              <p className="text-xs text-slate-400 mt-0.5">
                0đ / tin đăng trên website
              </p>
            </div>

            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-700 flex-1">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Đăng tin hiển thị trên Website svdanang.vn</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Kiểm duyệt & lên sóng trong vòng 24 giờ</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Gắn nút Nhắn Zalo & nhận hồ sơ ứng tuyển 1 chạm</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>Tự động gắn mã tin SV-xxxx & hạn nộp 14 ngày</span>
              </li>
            </ul>

            <Link
              href="/dang-tin"
              className="mt-6 min-h-[48px] w-full rounded-xl border-2 border-[#0D47A1] bg-white hover:bg-[#EFF6FF] text-[#0D47A1] font-bold text-sm inline-flex items-center justify-center transition-colors"
            >
              Đăng tin miễn phí ngay
            </Link>
          </div>

          {/* Package 2: VIP - Tuyển Gấp (Nổi bật) */}
          <div className="relative bg-white rounded-2xl border-2 border-[#F58220] p-5 sm:p-6 flex flex-col shadow-lg shadow-orange-500/10">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 bg-[#F58220] text-white text-xs font-extrabold px-3.5 py-1 rounded-full shadow-sm whitespace-nowrap">
              <Flame className="w-3.5 h-3.5 fill-current" />
              NỔI BẬT • TUYỂN NHANH
            </span>

            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#EA580C]">
                Gói 2
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-orange-50 text-[#EA580C] px-2.5 py-0.5 rounded-full">
                <Megaphone className="w-3 h-3" />
                Hiệu quả cao
              </span>
            </div>

            <h3 className="mt-2 text-lg sm:text-xl font-black text-slate-900">
              Gói VIP - Tuyển Gấp
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Tối đa độ phủ trên cả Web & Group Facebook 100k thành viên.
            </p>

            <div className="mt-4 pb-4 border-b border-orange-100">
              <p className="text-3xl font-black text-[#F58220]">
                199.000đ{" "}
                <span className="text-xs font-semibold text-slate-500">
                  / tin
                </span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Giá mẫu tham khảo • Duyệt ưu tiên ngay lập tức
              </p>
            </div>

            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-700 flex-1">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F58220] shrink-0 mt-0.5" />
                <span>
                  <strong>Ghim đầu trang chủ Web</strong> trong 7 ngày liên tiếp
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F58220] shrink-0 mt-0.5" />
                <span>
                  Gắn nhãn nổi bật <strong>Gấp / VIP</strong> thu hút ứng viên
                </span>
              </li>
              <li className="flex items-start gap-2">
                <BadgeCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  Cấp huy hiệu <strong>Tích xanh Đã xác thực</strong> tăng uy tín
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#F58220] shrink-0 mt-0.5" />
                <span>
                  <strong>Đăng bài ưu tiên trên Group Facebook 100k thành viên</strong> kèm link nhận hồ sơ trực tiếp
                </span>
              </li>
            </ul>

            <a
              href={adminZaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 min-h-[48px] w-full rounded-xl bg-[#F58220] hover:bg-[#EA580C] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Đăng ký gói VIP qua Zalo</span>
            </a>
          </div>

          {/* Package 3: Doanh Nghiệp / Chuỗi */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 sm:p-6 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#0D47A1]">
                Gói 3
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#EFF6FF] text-[#0D47A1] px-2.5 py-0.5 rounded-full">
                <Building2 className="w-3 h-3" />
                Theo tháng
              </span>
            </div>

            <h3 className="mt-2 text-lg sm:text-xl font-black text-slate-900">
              Gói Doanh Nghiệp / Chuỗi
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Dành cho chuỗi F&B, cửa hàng tiện lợi, công ty tuyển số lượng lớn.
            </p>

            <div className="mt-4 pb-4 border-b border-slate-100">
              <p className="text-3xl font-black text-[#0D47A1]">
                990.000đ{" "}
                <span className="text-xs font-semibold text-slate-500">
                  / tháng
                </span>
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Giá mẫu tham khảo • Đồng hành xuyên suốt
              </p>
            </div>

            <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-700 flex-1">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Đăng tin không giới hạn</strong> nhiều chi nhánh / vị trí
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Ghim VIP luân phiên</strong> đầu trang chủ & Tích xanh xác thực
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  <strong>Hỗ trợ lọc hồ sơ sinh viên</strong> phù hợp ca làm & gửi danh sách qua Zalo
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
                <span>
                  Ưu tiên xuất hiện trong Bản tin tổng hợp & Group Facebook 100k
                </span>
              </li>
            </ul>

            <a
              href={adminZaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 min-h-[48px] w-full rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Tư vấn gói Doanh nghiệp</span>
            </a>
          </div>
        </div>

        {/* Big Bottom CTA Banner */}
        <div className="mt-8 sm:mt-10 bg-gradient-to-r from-[#0D47A1] to-[#1565C0] rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="text-center md:text-left">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-100 mb-1">
              <ShieldCheck className="w-4 h-4 text-[#4ADE80]" />
              Hỗ trợ lên tin nhanh trong 15 phút • Zalo Admin: {ADMIN_ZALO_PHONE}
            </p>
            <h3 className="text-lg sm:text-2xl font-black leading-snug">
              Cần tuyển gấp trong hôm nay? Nhắn Admin hỗ trợ ngay!
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Gửi thông tin quán/doanh nghiệp qua Zalo, Admin hỗ trợ biên tập bài chuẩn và đẩy tin lên cộng đồng ngay lập tức.
            </p>
          </div>

          <a
            href={adminZaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto min-h-[52px] px-6 py-3.5 rounded-2xl bg-[#F58220] hover:bg-[#EA580C] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg transition-all whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-5 h-5 shrink-0" />
            <span>Nhắn Zalo Admin nhận báo giá & đăng tin ngay</span>
          </a>
        </div>
      </section>
    </div>
  );
}
