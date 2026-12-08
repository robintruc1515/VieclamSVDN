import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarClock,
  Eye,
  Flame,
  Hash,
  MapPin,
  MessageCircle,
  Newspaper,
  Sparkles,
} from "lucide-react";
import { fetchRecentApprovedJobs } from "@/lib/jobs";
import type { Job } from "@/data/mockJobs";
import {
  formatDeadlineDate,
  formatJobCode,
  formatVnDateLabel,
  getDefaultDeadlineDateString,
  getTodayVnDateString,
  getVnDateString,
  isDeadlineExpired,
} from "@/lib/format";
import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { jobs } = await fetchRecentApprovedJobs(7);
  const count = jobs.length;

  const title =
    count > 0
      ? `Bản tin việc làm sinh viên hôm nay (${count} tin mới) | ${SITE_NAME}`
      : `Bản tin việc làm sinh viên Đà Nẵng | ${SITE_NAME}`;
  const description =
    "Tổng hợp nhanh các việc làm thêm, part-time, thực tập, gia sư cho sinh viên Đà Nẵng mới nhất trong 7 ngày qua. Đọc lướt và nhắn Zalo trực tiếp.";

  return {
    title,
    description,
    alternates: { canonical: "/ban-tin" },
    openGraph: {
      type: "website",
      locale: "vi_VN",
      url: "/ban-tin",
      siteName: SITE_NAME,
      title,
      description,
      images: [
        {
          url: DEFAULT_OG_IMAGE,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

interface DigestGroup {
  id: "today" | "yesterday" | "earlier";
  title: string;
  subtitle: string;
  badgeClass: string;
  jobs: Job[];
}

function DigestJobRow({ job, showDateTag }: { job: Job; showDateTag?: boolean }) {
  const jobCode = formatJobCode(job.job_code, job.id);
  const deadlineLabel = formatDeadlineDate(job.deadline);
  const expired = isDeadlineExpired(job.deadline);
  const postedDateLabel = job.created_at
    ? formatVnDateLabel(getVnDateString(job.created_at))
    : "";

  return (
    <article
      className={`bg-white rounded-2xl border border-[#E2E8F0] p-3.5 sm:p-4 transition-colors hover:border-[#1565C0]/45 ${
        expired ? "opacity-80" : ""
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
              <Hash className="w-3 h-3 text-slate-400" />
              {jobCode}
            </span>

            {job.is_vip && !expired && (
              <span className="inline-flex items-center gap-0.5 bg-orange-50 text-[#F58220] border border-orange-200/80 text-[11px] font-extrabold px-2 py-0.5 rounded-md">
                <Flame className="w-3 h-3 fill-current" />
                Gấp / VIP
              </span>
            )}

            {job.is_verified && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A34A] bg-green-50 px-2 py-0.5 rounded-md">
                <BadgeCheck className="w-3 h-3" />
                Đã xác thực
              </span>
            )}

            {showDateTag && postedDateLabel && (
              <span className="text-[11px] font-medium text-slate-400">
                • Đăng {postedDateLabel}
              </span>
            )}
          </div>

          <Link
            href={`/viec-lam/${job.id}`}
            className="block text-[15px] sm:text-base font-extrabold text-slate-900 hover:text-[#0D47A1] leading-snug"
          >
            {job.title}
          </Link>

          <p className="text-xs sm:text-[13px] font-semibold text-[#1565C0] mt-0.5">
            {job.company_name}
          </p>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span className="font-extrabold text-[#F58220] text-sm">
              {job.salary}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {job.district}
                {job.near_university !== "Khác"
                  ? ` (Gần ${job.near_university})`
                  : ""}
              </span>
            </span>
            {deadlineLabel && (
              <span
                className={`inline-flex items-center gap-1 ${
                  expired ? "text-red-500 font-semibold" : "text-slate-500"
                }`}
              >
                <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                <span>Hạn nộp: {deadlineLabel}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>{(job.views_count ?? 0).toLocaleString("vi-VN")} lượt xem</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
          <a
            href={`https://zalo.me/${job.zalo_phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl border-2 border-[#0D47A1] bg-white hover:bg-[#EFF6FF] text-[#0D47A1] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span>Nhắn Zalo</span>
          </a>

          <Link
            href={`/viec-lam/${job.id}`}
            className="flex-1 sm:flex-none min-h-[44px] px-3.5 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-xs inline-flex items-center justify-center transition-colors whitespace-nowrap"
          >
            Xem chi tiết
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function DailyDigestPage() {
  const { jobs, error } = await fetchRecentApprovedJobs(7);

  const todayStr = getTodayVnDateString();
  const yesterdayStr = getDefaultDeadlineDateString(-1);

  const todayJobs: Job[] = [];
  const yesterdayJobs: Job[] = [];
  const earlierJobs: Job[] = [];

  for (const job of jobs) {
    const vnDate = job.created_at ? getVnDateString(job.created_at) : "";
    if (vnDate === todayStr) {
      todayJobs.push(job);
    } else if (vnDate === yesterdayStr) {
      yesterdayJobs.push(job);
    } else {
      earlierJobs.push(job);
    }
  }

  const groups: DigestGroup[] = [
    {
      id: "today",
      title: `Hôm nay (${formatVnDateLabel(todayStr)})`,
      subtitle: "Tin vừa được kiểm duyệt và đăng tải trong ngày",
      badgeClass: "bg-[#F58220] text-white",
      jobs: todayJobs,
    },
    {
      id: "yesterday",
      title: `Hôm qua (${formatVnDateLabel(yesterdayStr)})`,
      subtitle: "Việc làm mới đăng hôm qua vẫn đang nhận hồ sơ",
      badgeClass: "bg-[#0D47A1] text-white",
      jobs: yesterdayJobs,
    },
    {
      id: "earlier",
      title: "Các ngày trước đó (trong 7 ngày qua)",
      subtitle: "Tổng hợp các tin uy tín gần đây tại Đà Nẵng",
      badgeClass: "bg-slate-700 text-white",
      jobs: earlierJobs,
    },
  ];

  const nonEmptyGroups = groups.filter((g) => g.jobs.length > 0);

  return (
    <div className="pb-24 md:pb-14 bg-[#F8FAFC]">
      {/* Banner Header */}
      <section className="bg-gradient-to-r from-[#0A3A82] via-[#0D47A1] to-[#1565C0] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <Link
            href="/"
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white mb-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang chủ</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 bg-[#F58220] text-white text-xs font-extrabold px-3 py-1 rounded-full">
              <Newspaper className="w-3.5 h-3.5" />
              BẢN TIN 7 NGÀY QUA
            </span>
            <span className="text-xs font-semibold text-blue-100">
              Cập nhật liên tục • {jobs.length} việc làm mới
            </span>
          </div>

          <h1 className="text-xl sm:text-3xl font-black tracking-tight">
            Tổng hợp việc làm sinh viên Đà Nẵng{" "}
            <span className="text-[#F58220]">mới nhất</span>
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 mt-1.5 max-w-2xl leading-relaxed">
            Danh sách đọc lướt siêu nhanh các tin tuyển dụng đã kiểm duyệt trong 7 ngày gần nhất. Chạm &ldquo;Nhắn Zalo&rdquo; để ứng tuyển trực tiếp không qua trung gian.
          </p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 space-y-6">
        {error ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
            <p className="text-sm font-bold text-slate-900">
              Chưa tải được bản tin việc làm
            </p>
            <p className="text-xs text-slate-500 mt-1">{error}</p>
          </div>
        ) : nonEmptyGroups.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center">
            <Sparkles className="w-10 h-10 text-[#F58220] mx-auto mb-2.5" />
            <p className="text-base font-bold text-slate-900">
              Chưa có tin mới trong 7 ngày vừa qua
            </p>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Bạn có thể xem toàn bộ tin tuyển dụng đang mở trên trang chủ nhé.
            </p>
            <Link
              href="/"
              className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#0D47A1] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center"
            >
              Xem tất cả việc làm
            </Link>
          </div>
        ) : (
          nonEmptyGroups.map((group) => (
            <section key={group.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                      {group.title}
                    </h2>
                    <span
                      className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${group.badgeClass}`}
                    >
                      {group.jobs.length} tin
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {group.subtitle}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {group.jobs.map((job) => (
                  <DigestJobRow
                    key={job.id}
                    job={job}
                    showDateTag={group.id === "earlier"}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
