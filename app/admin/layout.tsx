import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quản trị | Việc làm Sinh viên Đà Nẵng",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
