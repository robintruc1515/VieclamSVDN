"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  const isDetailPage = pathname.startsWith("/viec-lam/");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <>
      {/* ================= MOBILE MINIMALIST 1-LINE COPYRIGHT (< md) ================= */}
      {!isDetailPage && (
        <footer className="md:hidden px-4 pt-4 pb-24 text-center">
          <p className="text-xs text-slate-400">
            © 2026 Việc làm SV Đà Nẵng • Miễn phí 100% cho sinh viên
          </p>
        </footer>
      )}

      {/* ================= DESKTOP 5-COLUMN FOOTER (>= md) ================= */}
      <footer className="hidden md:block bg-[#0A3A82] text-white mt-12">
        <div className="max-w-6xl mx-auto px-6 pt-11 pb-7">
          <div className="grid grid-cols-2 lg:grid-cols-12 gap-8">
            {/* Column 1: VỀ CHÚNG TÔI */}
            <div id="ve-chung-toi" className="lg:col-span-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-3.5">
                VỀ CHÚNG TÔI
              </h3>
              <p className="text-[13px] text-blue-100/90 leading-relaxed">
                svdanang.vn là cầu nối giữa sinh viên và nhà tuyển dụng tại Đà Nẵng, giúp bạn tìm kiếm cơ hội việc làm phù hợp và phát triển sự nghiệp.
              </p>

              <div className="flex items-center gap-2.5 mt-4">
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Việc làm sinh viên Đà Nẵng"
                  className="w-9 h-9 rounded-full bg-[#1877F2] hover:opacity-90 flex items-center justify-center transition-opacity"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>

                <a
                  href="https://zalo.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Zalo Việc làm sinh viên Đà Nẵng"
                  className="w-9 h-9 rounded-full bg-white hover:opacity-90 text-[#0068FF] flex items-center justify-center font-black text-[10px] tracking-tight transition-opacity"
                >
                  Zalo
                </a>

                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok Việc làm sinh viên Đà Nẵng"
                  className="w-9 h-9 rounded-full bg-[#0F172A] hover:opacity-90 flex items-center justify-center transition-opacity border border-white/15"
                >
                  <svg className="w-3.5 h-3.5 fill-white" viewBox="0 0 24 24">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>

                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube Việc làm sinh viên Đà Nẵng"
                  className="w-9 h-9 rounded-full bg-[#FF0000] hover:opacity-90 flex items-center justify-center transition-opacity"
                >
                  <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.5 31.5 0 0 0 0 12a31.5 31.5 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.5 31.5 0 0 0 24 12a31.5 31.5 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Column 2: LIÊN KẾT NHANH */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-3.5">
                LIÊN KẾT NHANH
              </h3>
              <ul className="space-y-2 text-[13px] text-blue-100/90">
                <li>
                  <Link href="/" className="hover:text-white transition-colors">
                    Trang chủ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ban-tin"
                    className="hover:text-white transition-colors"
                  >
                    Bản tin việc làm hôm nay
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#viec-lam-moi"
                    className="hover:text-white transition-colors"
                  >
                    Việc làm
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#doanh-nghiep"
                    className="hover:text-white transition-colors"
                  >
                    Doanh nghiệp
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#cam-nang"
                    className="hover:text-white transition-colors"
                  >
                    Cẩm nang nghề nghiệp
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#ve-chung-toi"
                    className="hover:text-white transition-colors"
                  >
                    Giới thiệu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#lien-he"
                    className="hover:text-white transition-colors"
                  >
                    Liên hệ
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: DÀNH CHO ỨNG VIÊN */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-3.5">
                DÀNH CHO ỨNG VIÊN
              </h3>
              <ul className="space-y-2 text-[13px] text-blue-100/90">
                <li>
                  <Link
                    href="/ban-tin"
                    className="hover:text-white transition-colors"
                  >
                    Bản tin việc làm hôm nay
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#viec-lam-moi"
                    className="hover:text-white transition-colors"
                  >
                    Tạo hồ sơ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ban-tin"
                    className="hover:text-white transition-colors"
                  >
                    Bản tin việc làm hôm nay
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#viec-lam-moi"
                    className="hover:text-white transition-colors"
                  >
                    Việc làm đã lưu
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ban-tin"
                    className="hover:text-white transition-colors"
                  >
                    Bản tin việc làm hôm nay
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#viec-lam-moi"
                    className="hover:text-white transition-colors"
                  >
                    Việc làm đã ứng tuyển
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#nhan-viec-moi"
                    className="hover:text-white transition-colors"
                  >
                    Nhận việc làm qua email
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#cam-nang"
                    className="hover:text-white transition-colors"
                  >
                    Hướng dẫn tìm việc
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: DÀNH CHO NHÀ TUYỂN DỤNG */}
            <div className="lg:col-span-2">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-3.5">
                DÀNH CHO NHÀ TUYỂN DỤNG
              </h3>
              <ul className="space-y-2 text-[13px] text-blue-100/90">
                <li>
                  <Link
                    href="/dang-tin"
                    className="hover:text-[#F58220] font-semibold transition-colors"
                  >
                    Đăng tin tuyển dụng
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dang-tin"
                    className="hover:text-white transition-colors"
                  >
                    Quản lý tin tuyển dụng
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dang-tin"
                    className="hover:text-white transition-colors"
                  >
                    Tìm hồ sơ ứng viên
                  </Link>
                </li>
                <li>
                  <Link
                    href="/bao-gia"
                    className="hover:text-[#F58220] font-semibold transition-colors"
                  >
                    Bảng giá dịch vụ
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dang-tin"
                    className="hover:text-white transition-colors"
                  >
                    Hướng dẫn đăng tin
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 5: LIÊN HỆ */}
            <div id="lien-he" className="lg:col-span-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-white mb-3.5">
                LIÊN HỆ
              </h3>
              <ul className="space-y-2.5 text-[13px] text-blue-100/90">
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-blue-200 shrink-0 mt-0.5" />
                  <span>142 Lê Duẩn, Hải Châu, Đà Nẵng</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-blue-200 shrink-0" />
                  <a
                    href="tel:02361234567"
                    className="hover:text-white transition-colors"
                  >
                    0236 123 4567
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-200 shrink-0" />
                  <a
                    href="mailto:info@svdanang.vn"
                    className="hover:text-white transition-colors break-all"
                  >
                    info@svdanang.vn
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-blue-200 shrink-0" />
                  <span>Thứ 2 - Thứ 7: 8:00 - 17:30</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-9 pt-5 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-blue-200/85">
            <p>
              © 2026 svdanang.vn - Kết nối việc làm, dẫn lối tương lai
            </p>
            <div className="flex items-center gap-2.5">
              <Link
                href="/#ve-chung-toi"
                className="hover:text-white transition-colors"
              >
                Chính sách bảo mật
              </Link>
              <span className="text-white/30">|</span>
              <Link
                href="/#ve-chung-toi"
                className="hover:text-white transition-colors"
              >
                Điều khoản sử dụng
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
