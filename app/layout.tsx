import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import AuthAccountModal from "@/components/AuthAccountModal";
import { StudentAppProvider } from "@/components/StudentAppProvider";
import { DEFAULT_OG_IMAGE, SITE_NAME, getSiteUrl } from "@/lib/site";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${SITE_NAME} | Kết nối việc làm - Dẫn lối tương lai`,
  description:
    "Cổng tìm việc làm bán thời gian (part-time), thực tập sinh, việc làm online, gia sư và CTV uy tín, miễn phí 100% dành cho sinh viên tại Đà Nẵng.",
  keywords: [
    "việc làm sinh viên Đà Nẵng",
    "việc làm thêm Đà Nẵng",
    "part-time sinh viên Đà Nẵng",
    "thực tập sinh Đà Nẵng",
    "gia sư Đà Nẵng",
    "việc làm gần ĐH Kinh Tế Đà Nẵng",
    "việc làm gần ĐH Bách Khoa Đà Nẵng",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: "/",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Việc làm thêm uy tín, miễn phí`,
    description:
      "Tìm nhanh việc làm thêm, thực tập, gia sư theo quận và gần trường đại học tại Đà Nẵng. Nhắn Zalo & ứng tuyển 1 chạm không thu phí.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - Cầu Rồng Đà Nẵng`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Việc làm thêm uy tín, miễn phí`,
    description:
      "Tìm nhanh việc làm thêm, thực tập, gia sư theo quận và gần trường đại học tại Đà Nẵng.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0D47A1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body
        className={`${beVietnamPro.className} min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 antialiased`}
      >
        <StudentAppProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
          <AuthAccountModal />
        </StudentAppProvider>
      </body>
    </html>
  );
}
