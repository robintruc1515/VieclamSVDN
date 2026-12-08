import type { Metadata } from "next";
import { fetchApprovedJobs } from "@/lib/jobs";
import HomeJobBoard from "@/components/HomeJobBoard";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { jobs } = await fetchApprovedJobs();
  const count = jobs.length;

  const title =
    count > 0
      ? `${SITE_NAME} | ${count} việc làm thêm uy tín mới nhất`
      : `${SITE_NAME} | Kết nối việc làm - Dẫn lối tương lai`;
  const description =
    count > 0
      ? `Khám phá ngay ${count} tin tuyển dụng part-time, thực tập sinh, gia sư, CTV mới nhất tại Hải Châu, Liên Chiểu, Ngũ Hành Sơn, Sơn Trà, Thanh Khê (Đà Nẵng).`
      : "Cổng tìm việc làm bán thời gian, thực tập sinh, việc làm online, gia sư uy tín và miễn phí dành cho sinh viên tại TP. Đà Nẵng.";

  return {
    title,
    description,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: "/",
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: SITE_NAME,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function HomePage() {
  const { jobs, error } = await fetchApprovedJobs();

  return <HomeJobBoard initialJobs={jobs} dbError={error} />;
}
