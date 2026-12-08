import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  GraduationCap,
  Hash,
  MapPin,
  ShieldAlert,
  Sparkles,
  Users,
  ClipboardList,
  Gift,
} from "lucide-react";
import { fetchApprovedJobById, fetchRelatedJobs } from "@/lib/jobs";
import JobDetailActions from "@/components/JobDetailActions";
import JobCard from "@/components/JobCard";
import BrandLogo from "@/components/BrandLogo";
import JobViewCounter from "@/components/JobViewCounter";
import VerifiedBadgeModal from "@/components/VerifiedBadgeModal";
import ReportJobButton from "@/components/ReportJobButton";
import { DEFAULT_OG_IMAGE, SITE_NAME, getSiteUrl } from "@/lib/site";
import {
  formatDeadlineDate,
  formatJobCode,
  isDeadlineExpired,
} from "@/lib/format";

export const dynamic = "force-dynamic";

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: JobDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const job = await fetchApprovedJobById(id);

  if (!job) {
    return {
      title: `Không tìm thấy tin tuyển dụng | ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  const shareTitle = `[${job.district}] ${job.title} - Lương ${job.salary}`;
  const verifiedText = job.is_verified ? " (Đã xác thực)" : "";
  const shiftsText =
    job.shifts.length > 0 ? job.shifts.join(", ") : "Linh hoạt";
  const uniText =
    job.near_university !== "Khác" ? ` • Gần ${job.near_university}` : "";
  const shareDescription = `${job.company_name}${verifiedText} • Ca làm: ${shiftsText}${uniText}. Xem chi tiết và nhắn Zalo trực tiếp!`;

  return {
    title: shareTitle,
    description: shareDescription,
    alternates: {
      canonical: `/viec-lam/${job.id}`,
    },
    openGraph: {
      type: "article",
      locale: "vi_VN",
      url: `/viec-lam/${job.id}`,
      siteName: SITE_NAME,
      title: shareTitle,
      description: shareDescription,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: shareTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description: shareDescription,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = await fetchApprovedJobById(id);

  if (!job) {
    notFound();
  }

  const relatedJobs = await fetchRelatedJobs(job, 3);
  const siteUrl = getSiteUrl();
  const jobCode = formatJobCode(job.job_code, job.id);
  const deadlineLabel = formatDeadlineDate(job.deadline);
  const expired = isDeadlineExpired(job.deadline);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: [...job.description, ...job.requirements].join(" "),
    datePosted: job.created_at ?? new Date().toISOString(),
    ...(job.deadline ? { validThrough: job.deadline.slice(0, 10) } : {}),
    employmentType:
      job.category === "Thực tập sinh" ? "INTERN" : "PART_TIME",
    hiringOrganization: {
      "@type": "Organization",
      name: job.company_name,
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: job.address,
        addressLocality: job.district,
        addressRegion: "Đà Nẵng",
        addressCountry: "VN",
      },
    },
    url: `${siteUrl}/viec-lam/${job.id}`,
  };

  return (
    <div className="pb-24 bg-[#F8FAFC]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {/* App-like Minimalist 56px Top Bar on Mobile (< md) */}
      <JobDetailActions job={job} mode="mobileHeader" />

      {/* Royal Blue Subheader on Desktop (>= md) */}
      <div className="hidden md:block bg-gradient-to-r from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-blue-100 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại danh sách việc làm Đà Nẵng</span>
          </Link>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-3.5 md:pt-6">
        {/* Main Job Detail Card */}
        <article className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-6">
          {/* Header Row with Brand Logo */}
          <div className="flex items-start gap-3.5 sm:gap-5">
            <BrandLogo
              brand={job.brand_key}
              companyName={job.company_name}
              variant="square"
              size="md"
            />

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 bg-[#EFF6FF] text-[#0D47A1] text-xs font-bold px-2.5 py-0.5 rounded-lg">
                    <Briefcase className="w-3.5 h-3.5" />
                    {job.category}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs font-bold px-2.5 py-0.5 rounded-lg">
                    <Hash className="w-3 h-3 text-slate-500" />
                    Mã tin: {jobCode}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <JobViewCounter
                    jobId={job.id}
                    initialViews={job.views_count ?? 0}
                    className="font-medium text-slate-500"
                  />
                  <span className="font-medium text-slate-400 md:text-[#F58220] md:font-semibold">
                    {job.posted_at}
                  </span>
                </div>
              </div>

              <h1 className="mt-1.5 text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {job.title}
              </h1>

              <div className="mt-1 flex flex-wrap items-center gap-1.5">
                <span className="text-sm sm:text-base font-bold text-[#1565C0]">
                  {job.company_name}
                </span>
                {job.is_verified && (
                  <VerifiedBadgeModal
                    companyName={job.company_name}
                    address={job.address}
                    district={job.district}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Inline Desktop CTA Bar */}
          <JobDetailActions job={job} mode="inline" />

          {/* Key Metadata Box */}
          <div className="mt-4 sm:mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5 p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#F58220] flex items-center justify-center shrink-0">
                <CircleDollarSign className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Mức lương</p>
                <p className="text-base font-extrabold text-[#F58220]">
                  {job.salary}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Hạn nộp hồ sơ
                </p>
                <p
                  className={`text-sm font-bold ${
                    expired ? "text-red-600" : "text-slate-800"
                  }`}
                >
                  {deadlineLabel ? `Hạn nộp: ${deadlineLabel}` : "Đang cập nhật"}
                  {expired && " (Đã hết hạn)"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Khu vực làm việc
                </p>
                <p className="text-sm font-bold text-slate-800">
                  Quận {job.district}, Đà Nẵng
                </p>
              </div>
            </div>

            <div className="sm:col-span-3 flex items-start gap-3 pt-3 border-t border-slate-200/70">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Địa chỉ làm việc cụ thể
                </p>
                <p className="text-sm font-bold text-slate-800 leading-snug">
                  {job.address}
                </p>
                <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D47A1] mt-1">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>{job.distance_note}</span>
                </p>
              </div>
            </div>

            <div className="sm:col-span-3 flex items-start gap-3 pt-3 border-t border-slate-200/70">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-slate-500">
                  Ca làm & Thời gian đăng ký
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1.5 mb-1.5">
                  {job.shifts.map((shift) => (
                    <span
                      key={shift}
                      className="text-xs font-semibold bg-white border border-[#E2E8F0] text-slate-700 px-2.5 py-1 rounded-lg"
                    >
                      {shift}
                    </span>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  {job.shift_detail}
                </p>
              </div>
            </div>
          </div>

          {/* Safety Warning Box + Report Trigger */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-orange-50/80 border border-orange-200/80 text-slate-800">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-[#F58220] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm font-semibold leading-relaxed">
                Lưu ý: Không đóng bất kỳ khoản phí nào khi đi phỏng vấn/nhận việc.
              </p>
            </div>
            <div className="shrink-0">
              <ReportJobButton
                jobId={job.id}
                jobCode={jobCode}
                jobTitle={job.title}
              />
            </div>
          </div>

          {/* Detailed Sections */}
          <div className="mt-6 space-y-6">
            {job.description.length > 0 && (
              <section>
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900 mb-2.5">
                  <ClipboardList className="w-5 h-5 text-[#0D47A1]" />
                  <span>Mô tả công việc</span>
                </h2>
                <ul className="space-y-2.5">
                  {job.description.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D47A1] mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {job.requirements.length > 0 && (
              <section className="pt-5 border-t border-slate-100">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900 mb-2.5">
                  <Sparkles className="w-5 h-5 text-[#F58220]" />
                  <span>Yêu cầu ứng viên</span>
                </h2>
                <ul className="space-y-2.5">
                  {job.requirements.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#0D47A1] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {job.benefits.length > 0 && (
              <section className="pt-5 border-t border-slate-100">
                <h2 className="flex items-center gap-2 text-base sm:text-lg font-extrabold text-slate-900 mb-2.5">
                  <Gift className="w-5 h-5 text-[#16A34A]" />
                  <span>Quyền lợi được hưởng</span>
                </h2>
                <ul className="space-y-2.5">
                  {job.benefits.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>

        {/* Related Jobs */}
        {relatedJobs.length > 0 && (
          <section className="mt-6">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 uppercase mb-3">
              Việc làm tương tự tại Đà Nẵng
            </h2>
            <div className="space-y-3">
              {relatedJobs.map((related) => (
                <JobCard key={related.id} job={related} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fixed Bottom Action Bar ("Nhắn Zalo" | "Ứng tuyển 1 chạm") */}
      <JobDetailActions job={job} mode="sticky" />
    </div>
  );
}
