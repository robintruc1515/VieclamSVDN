"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Clock, Users } from "lucide-react";
import {
  ADMIN_ZALO_PHONE,
  COMMUNITY_FACEBOOK_URL,
  CONTACT_EMAIL,
  CONTACT_LOCATION,
  formatPhoneDisplay,
  getAdminZaloUrl,
} from "@/lib/site";

export default function Footer() {
  const pathname = usePathname();
  const isDetailPage = pathname.startsWith("/viec-lam/");

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const adminZaloUrl = getAdminZaloUrl();
  const formattedPhone = formatPhoneDisplay(ADMIN_ZALO_PHONE);

  return (
    <>
      {/* ================= MOBILE COMPACT FOOTER (< md) ================= */}
      {!isDetailPage && (
        <footer className="md:hidden px-4 pt-5 pb-24 text-center border-t border-slate-200/70 bg-white">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs text-slate-600 font-medium">
            <a
              href={adminZaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0D47A1] font-bold hover:underline"
            >
              Zalo Admin: {formattedPhone}
            </a>
            <span className="text-slate-300">•</span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-[#0D47A1] transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="mt-1.5">
            <a
              href={COMMUNITY_FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1877F2] hover:underline"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Group Facebook 100k+ Việc làm SV Đà Nẵng</span>
            </a>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            © 2026 svdanang.vn • {CONTACT_LOCATION} • Miễn phí 100% cho sinh viên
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
                svdanang.vn là cầu nối giữa sinh viên và nhà tuyển dụng tại Đà Nẵng, giúp bạn tìm kiếm cơ hội việc làm phù hợp và an toàn.
              </p>

              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                <a
                  href={COMMUNITY_FACEBOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Group Facebook Việc làm sinh viên Đà Nẵng"
                  className="h-9 px-3.5 rounded-full bg-[#1877F2] hover:opacity-90 inline-flex items-center gap-1.5 text-xs font-bold text-white transition-opacity"
                >
                  <svg className="w-3.5 h-3.5 fill-white shrink-0" viewBox="0 0 24 24">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                  <span>Group 100k+</span>
                </a>

                <a
                  href={adminZaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Zalo Admin Việc làm sinh viên Đà Nẵng"
                  className="h-9 px-3.5 rounded-full bg-white hover:opacity-90 text-[#0068FF] inline-flex items-center justify-center font-black text-xs tracking-tight transition-opacity"
                >
                  Zalo Admin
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
                    href="/don-cua-toi"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    Đơn ứng tuyển của tôi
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
                    href="/bao-gia"
                    className="hover:text-[#F58220] font-semibold transition-colors"
                  >
                    Bảng giá dịch vụ
                  </Link>
                </li>
                <li>
                  <a
                    href={adminZaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Liên hệ duyệt tin / VIP
                  </a>
                </li>
                <li>
                  <a
                    href={COMMUNITY_FACEBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Cộng đồng 100k+ SV Đà Nẵng
                  </a>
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
                  <span>Khu vực: {CONTACT_LOCATION}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-blue-200 shrink-0" />
                  <a
                    href={adminZaloUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors font-semibold"
                  >
                    Zalo / SĐT: {formattedPhone}
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-blue-200 shrink-0" />
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-blue-200 shrink-0 mt-0.5" />
                  <a
                    href={COMMUNITY_FACEBOOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors leading-snug"
                  >
                    Cộng đồng: Group Facebook Việc làm SV Đà Nẵng
                  </a>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-blue-200 shrink-0" />
                  <span>Hỗ trợ online hằng ngày: 8:00 - 21:00</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-9 pt-5 border-t border-white/15 flex items-center justify-between gap-3 text-xs text-blue-200/85">
            <p>
              © 2026 svdanang.vn - Kết nối việc làm sinh viên Đà Nẵng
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
