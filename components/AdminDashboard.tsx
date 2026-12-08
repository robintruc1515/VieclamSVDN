"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock,
  Eraser,
  ExternalLink,
  Eye,
  Flag,
  Flame,
  GraduationCap,
  Hash,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Pencil,
  Phone,
  PlusCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import {
  DISTRICTS,
  JOB_CATEGORIES,
  POST_JOB_UNIVERSITIES,
  SHIFTS,
  type District,
  type JobCategory,
  type ShiftType,
  type UniversityOption,
} from "@/data/mockJobs";
import {
  APPLICATION_STATUS_META,
  formatDeadlineDate,
  formatJobCode,
  formatPostedAt,
  isDeadlineExpired,
  normalizePhoneDigits,
  normalizeScreeningAnswers,
  normalizeScreeningQuestions,
  type ApplicationStatus,
  type DbJobRow,
} from "@/lib/format";
import {
  buildApplicantsSummaryText,
  buildDailyDigestFacebookPost,
  buildFacebookPostText,
  type AdminApplicationRow,
  type AdminJobReportRow,
} from "@/lib/admin";
import { getSiteUrl } from "@/lib/site";
import {
  parseFacebookJob,
  type ParsedFacebookJob,
} from "@/lib/parseFacebookJob";
import ScreeningQuestionsPicker from "@/components/ScreeningQuestionsPicker";
import { createClient } from "@/lib/supabase/client";

type JobStatusTab = "pending" | "approved" | "closed";
type AdminTab = JobStatusTab | "reports";

interface AdminDashboardProps {
  initialJobs: DbJobRow[];
  initialApplications: AdminApplicationRow[];
  initialReports?: AdminJobReportRow[];
  initialSubscribersCount: number;
  adminEmail: string;
}

interface QuickEditFormState {
  title: string;
  company_name: string;
  salary_text: string;
  zalo_phone: string;
  district: District;
  near_university: UniversityOption;
  address: string;
  deadline: string;
  description: string;
  requirements: string;
  screening_questions: string[];
}

interface QuickCreateFormState {
  title: string;
  company_name: string;
  category: JobCategory;
  district: District;
  near_university: UniversityOption;
  salary_text: string;
  shifts: ShiftType[];
  address: string;
  zalo_phone: string;
  deadline: string;
  description: string;
  requirements: string;
  screening_questions: string[];
  publishNow: boolean;
  is_verified: boolean;
  is_vip: boolean;
}

const DEFAULT_CREATE_FORM: QuickCreateFormState = {
  title: "",
  company_name: "",
  category: "Part-time",
  district: "Hải Châu",
  near_university: "ĐH Kinh Tế",
  salary_text: "",
  shifts: ["Xoay ca/Linh hoạt"],
  address: "",
  zalo_phone: "",
  deadline: "",
  description: "",
  requirements: "",
  screening_questions: [],
  publishNow: true,
  is_verified: false,
  is_vip: false,
};

const APPLICATION_STATUS_OPTIONS: ApplicationStatus[] = [
  "sent",
  "viewed",
  "contacted",
  "closed",
];

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below when clipboard permission is restricted
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function AdminDashboard({
  initialJobs,
  initialApplications,
  initialReports = [],
  initialSubscribersCount,
  adminEmail,
}: AdminDashboardProps) {
  const router = useRouter();
  const [jobs, setJobs] = useState<DbJobRow[]>(initialJobs);
  const [applications, setApplications] =
    useState<AdminApplicationRow[]>(initialApplications);
  const [reports, setReports] = useState<AdminJobReportRow[]>(initialReports);
  const [subscribersCount] = useState<number>(initialSubscribersCount);

  useEffect(() => {
    setJobs(initialJobs);
  }, [initialJobs]);

  useEffect(() => {
    setApplications(initialApplications);
  }, [initialApplications]);

  useEffect(() => {
    setReports(initialReports);
  }, [initialReports]);

  const [activeTab, setActiveTab] = useState<AdminTab>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [busyJobId, setBusyJobId] = useState<string | null>(null);
  const [busyReportJobId, setBusyReportJobId] = useState<string | null>(null);
  const [busyAppId, setBusyAppId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Toast feedback
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createForm, setCreateForm] = useState<QuickCreateFormState>(
    DEFAULT_CREATE_FORM
  );
  const [isCreatingJob, setIsCreatingJob] = useState(false);
  const [fbRawText, setFbRawText] = useState("");
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [parseNotice, setParseNotice] = useState("");
  const [isParsingAi, setIsParsingAi] = useState(false);
  const [parseEngineLabel, setParseEngineLabel] = useState("");

  const [editingJob, setEditingJob] = useState<DbJobRow | null>(null);
  const [editForm, setEditForm] = useState<QuickEditFormState | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [applicantsModalJob, setApplicantsModalJob] = useState<DbJobRow | null>(
    null
  );
  const [deletingJob, setDeletingJob] = useState<DbJobRow | null>(null);

  const showToast = (
    message: string,
    type: "success" | "error" = "success"
  ) => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Derived stats & maps
  const pendingCount = useMemo(
    () => jobs.filter((j) => j.status === "pending").length,
    [jobs]
  );
  const approvedCount = useMemo(
    () => jobs.filter((j) => j.status === "approved").length,
    [jobs]
  );
  const closedCount = useMemo(
    () => jobs.filter((j) => j.status === "closed").length,
    [jobs]
  );
  const pendingReportsCount = useMemo(
    () => reports.filter((r) => r.status === "pending").length,
    [reports]
  );

  const jobById = useMemo(() => {
    const map = new Map<string, DbJobRow>();
    for (const job of jobs) {
      map.set(job.id, job);
    }
    return map;
  }, [jobs]);

  const pendingReportsByJob = useMemo(() => {
    const map = new Map<string, AdminJobReportRow[]>();
    for (const report of reports) {
      if (report.status !== "pending") continue;
      const list = map.get(report.job_id) ?? [];
      list.push(report);
      map.set(report.job_id, list);
    }
    return map;
  }, [reports]);

  const groupedReportedJobs = useMemo(() => {
    const map = new Map<
      string,
      {
        jobId: string;
        job: DbJobRow | null;
        reports: AdminJobReportRow[];
        pendingCount: number;
        latestAt: string;
      }
    >();

    for (const report of reports) {
      const existing = map.get(report.job_id);
      if (!existing) {
        map.set(report.job_id, {
          jobId: report.job_id,
          job: jobById.get(report.job_id) ?? null,
          reports: [report],
          pendingCount: report.status === "pending" ? 1 : 0,
          latestAt: report.created_at,
        });
      } else {
        existing.reports.push(report);
        if (report.status === "pending") {
          existing.pendingCount += 1;
        }
        if (report.created_at > existing.latestAt) {
          existing.latestAt = report.created_at;
        }
      }
    }

    const q = normalizeVietnamese(searchQuery);
    const list = Array.from(map.values()).filter((group) => {
      if (!q) return true;
      const jobText = group.job
        ? `${formatJobCode(group.job.job_code, group.job.id)} ${group.job.title} ${group.job.company_name} ${group.job.district}`
        : group.jobId;
      const reportsText = group.reports
        .map((r) => `${r.reason} ${r.note} ${r.reporter_contact}`)
        .join(" ");
      return normalizeVietnamese(`${jobText} ${reportsText}`).includes(q);
    });

    return list.sort((a, b) => {
      if (a.pendingCount !== b.pendingCount) {
        return b.pendingCount - a.pendingCount;
      }
      return b.latestAt.localeCompare(a.latestAt);
    });
  }, [reports, jobById, searchQuery]);

  const applicationsByJob = useMemo(() => {
    const map = new Map<string, AdminApplicationRow[]>();
    for (const app of applications) {
      const list = map.get(app.job_id) ?? [];
      list.push(app);
      map.set(app.job_id, list);
    }
    return map;
  }, [applications]);

  const filteredJobs = useMemo(() => {
    if (activeTab === "reports") return [];
    const q = normalizeVietnamese(searchQuery);
    return jobs.filter((job) => {
      if (job.status !== activeTab) return false;
      if (!q) return true;
      const haystack = normalizeVietnamese(
        `${formatJobCode(job.job_code, job.id)} ${job.title} ${job.company_name} ${job.district} ${job.zalo_phone} ${job.near_university}`
      );
      return haystack.includes(q);
    });
  }, [jobs, activeTab, searchQuery]);

  const handleHideReportedJob = async (jobId: string) => {
    setBusyReportJobId(jobId);
    try {
      const supabase = createClient();
      const [jobRes, reportRes] = await Promise.all([
        supabase
          .from("jobs")
          .update({ status: "closed", is_flagged: false })
          .eq("id", jobId),
        supabase
          .from("job_reports")
          .update({ status: "resolved" })
          .eq("job_id", jobId)
          .eq("status", "pending"),
      ]);

      if (jobRes.error || reportRes.error) {
        showToast(
          `Lỗi xử lý báo cáo: ${jobRes.error?.message || reportRes.error?.message}`,
          "error"
        );
        return;
      }

      setJobs((prev) =>
        prev.map((j) =>
          j.id === jobId ? { ...j, status: "closed", is_flagged: false } : j
        )
      );
      setReports((prev) =>
        prev.map((r) =>
          r.job_id === jobId && r.status === "pending"
            ? { ...r, status: "resolved" }
            : r
        )
      );
      showToast("Đã ẩn tin bị báo cáo và đánh dấu xử lý xong.");
    } catch {
      showToast("Lỗi kết nối khi ẩn tin bị báo cáo.", "error");
    } finally {
      setBusyReportJobId(null);
    }
  };

  const handleDismissJobReports = async (jobId: string) => {
    setBusyReportJobId(jobId);
    try {
      const supabase = createClient();
      const [reportRes, jobRes] = await Promise.all([
        supabase
          .from("job_reports")
          .update({ status: "resolved" })
          .eq("job_id", jobId)
          .eq("status", "pending"),
        supabase.from("jobs").update({ is_flagged: false }).eq("id", jobId),
      ]);

      if (reportRes.error || jobRes.error) {
        showToast(
          `Lỗi bỏ qua báo cáo: ${reportRes.error?.message || jobRes.error?.message}`,
          "error"
        );
        return;
      }

      setReports((prev) =>
        prev.map((r) =>
          r.job_id === jobId && r.status === "pending"
            ? { ...r, status: "resolved" }
            : r
        )
      );
      setJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, is_flagged: false } : j))
      );
      showToast("Đã bỏ qua báo cáo và gỡ cờ cảnh báo cho tin này.");
    } catch {
      showToast("Lỗi kết nối khi bỏ qua báo cáo.", "error");
    } finally {
      setBusyReportJobId(null);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } catch {
      showToast("Không thể đăng xuất lúc này.", "error");
      setIsSigningOut(false);
    }
  };

  const handleUpdateStatus = async (
    job: DbJobRow,
    nextStatus: DbJobRow["status"]
  ) => {
    setBusyJobId(job.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("jobs")
        .update({ status: nextStatus })
        .eq("id", job.id);

      if (error) {
        showToast(`Lỗi cập nhật: ${error.message}`, "error");
        return;
      }

      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id ? { ...item, status: nextStatus } : item
        )
      );

      if (nextStatus === "approved") {
        showToast("Đã duyệt tin! Tin đã hiển thị trên trang chủ.");
      } else if (nextStatus === "closed") {
        showToast("Đã chuyển tin sang trạng thái Đã đóng.");
      } else {
        showToast("Đã cập nhật trạng thái tin.");
      }
    } catch {
      showToast("Lỗi kết nối khi cập nhật trạng thái.", "error");
    } finally {
      setBusyJobId(null);
    }
  };

  const handleToggleFlag = async (
    job: DbJobRow,
    field: "is_verified" | "is_vip"
  ) => {
    const nextValue = !job[field];
    setBusyJobId(job.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("jobs")
        .update({ [field]: nextValue })
        .eq("id", job.id);

      if (error) {
        showToast(`Lỗi cập nhật: ${error.message}`, "error");
        return;
      }

      setJobs((prev) =>
        prev.map((item) =>
          item.id === job.id ? { ...item, [field]: nextValue } : item
        )
      );

      if (field === "is_verified") {
        showToast(
          nextValue
            ? "Đã gắn tích xanh Đã xác thực."
            : "Đã tắt huy hiệu Đã xác thực."
        );
      } else {
        showToast(
          nextValue
            ? "Đã ghim VIP lên đầu trang chủ!"
            : "Đã bỏ ghim VIP của tin."
        );
      }
    } catch {
      showToast("Lỗi kết nối khi cập nhật.", "error");
    } finally {
      setBusyJobId(null);
    }
  };

  const openQuickEdit = (job: DbJobRow) => {
    setEditingJob(job);
    setEditForm({
      title: job.title,
      company_name: job.company_name,
      salary_text: job.salary_text,
      zalo_phone: job.zalo_phone,
      district: (job.district as District) || "Hải Châu",
      near_university: (job.near_university as UniversityOption) || "Khác",
      address: job.address,
      deadline: job.deadline ? job.deadline.slice(0, 10) : "",
      description: job.description,
      requirements: job.requirements ?? "",
      screening_questions: normalizeScreeningQuestions(job.screening_questions),
    });
  };

  const handleCreateQuickJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.title.trim() || !createForm.company_name.trim()) {
      showToast("Vui lòng nhập tên quán và vị trí tuyển dụng.", "error");
      return;
    }
    if (createForm.shifts.length === 0) {
      showToast("Vui lòng chọn ít nhất 1 ca làm việc.", "error");
      return;
    }

    setIsCreatingJob(true);
    try {
      const supabase = createClient();
      const basePayload = {
        title: createForm.title.trim(),
        company_name: createForm.company_name.trim(),
        category: createForm.category,
        district: createForm.district,
        near_university: createForm.near_university,
        salary_text: createForm.salary_text.trim(),
        shifts: createForm.shifts,
        address: createForm.address.trim(),
        description: createForm.description.trim(),
        requirements: createForm.requirements.trim(),
        zalo_phone: normalizePhoneDigits(createForm.zalo_phone),
        status: createForm.publishNow ? ("approved" as const) : ("pending" as const),
        is_verified: createForm.is_verified,
        is_vip: createForm.is_vip,
      };
      const cleanQuestions = normalizeScreeningQuestions(
        createForm.screening_questions
      );
      const fullPayload = {
        ...basePayload,
        ...(createForm.deadline ? { deadline: createForm.deadline } : {}),
        ...(cleanQuestions.length > 0
          ? { screening_questions: cleanQuestions }
          : {}),
      };

      let res = await supabase
        .from("jobs")
        .insert(fullPayload)
        .select("*")
        .single();

      if (
        res.error &&
        (res.error.message.includes("deadline") ||
          res.error.message.includes("screening_questions"))
      ) {
        res = await supabase
          .from("jobs")
          .insert(basePayload)
          .select("*")
          .single();
      }

      if (res.error || !res.data) {
        showToast(
          `Không thể tạo tin mới: ${res.error?.message ?? "Lỗi không xác định"}`,
          "error"
        );
        return;
      }

      const createdJob = res.data as DbJobRow;
      setJobs((prev) => [createdJob, ...prev]);
      setActiveTab(createdJob.status);
      setIsCreateModalOpen(false);
      setCreateForm(DEFAULT_CREATE_FORM);
      setFbRawText("");
      setParseWarnings([]);
      setParseNotice("");
      showToast(
        createdJob.status === "approved"
          ? "Đã đăng và hiển thị tin tuyển dụng mới!"
          : "Đã tạo tin mới ở trạng thái Chờ duyệt!"
      );
    } catch {
      showToast("Lỗi kết nối khi đăng tin mới.", "error");
    } finally {
      setIsCreatingJob(false);
    }
  };

  const applyParsedResultToForm = (
    parsed: ParsedFacebookJob,
    engineLabel: string,
    extraNotice?: string
  ) => {
    setCreateForm((prev) => ({
      ...prev,
      title: parsed.title || prev.title,
      company_name: parsed.company_name,
      category: parsed.category,
      district: parsed.district || prev.district,
      near_university: parsed.near_university,
      salary_text: parsed.salary_text || prev.salary_text,
      shifts: parsed.shifts.length > 0 ? parsed.shifts : prev.shifts,
      address: parsed.address,
      zalo_phone: parsed.zalo_phone,
      description: parsed.description || parsed.cleaned_text,
      requirements: parsed.requirements,
    }));

    setParseWarnings(parsed.missing_fields);
    setParseEngineLabel(engineLabel);

    const notes: string[] = [];
    if (extraNotice) {
      notes.push(extraNotice);
    }
    if (parsed.is_remote) {
      notes.push("Nhận diện việc làm Remote/Online");
    }
    if (parsed.detected_work_modes.length > 0) {
      notes.push(`Hình thức: ${parsed.detected_work_modes.join(", ")}`);
    }
    if (parsed.detected_university_note) {
      notes.push(parsed.detected_university_note);
    }
    setParseNotice(notes.join(" • "));
  };

  const handleParseFacebookPostLocal = () => {
    if (!fbRawText.trim()) {
      showToast("Vui lòng dán nội dung bài Facebook cần tách trước.", "error");
      return;
    }

    const parsed = parseFacebookJob(fbRawText);
    applyParsedResultToForm(parsed, "⚡ Đã tách tức thì bằng bộ lọc cục bộ");
    showToast("Đã tách tin tức thì & điền tự động vào form!");
  };

  const handleParseWithGeminiAi = async () => {
    if (!fbRawText.trim()) {
      showToast("Vui lòng dán nội dung bài Facebook cần tách trước.", "error");
      return;
    }

    setIsParsingAi(true);
    try {
      const response = await fetch("/api/admin/parse-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawText: fbRawText }),
      });

      const payload = (await response.json().catch(() => null)) as {
        parsed?: ParsedFacebookJob;
        engine?: "gemini" | "fallback";
        fallbackNotice?: string;
        error?: string;
      } | null;

      if (response.ok && payload?.parsed) {
        const isGemini = payload.engine === "gemini";
        applyParsedResultToForm(
          payload.parsed,
          isGemini
            ? "✨ Đã tách chuẩn bằng Gemini AI"
            : "⚡ Đã tách bằng bộ lọc cục bộ (fallback)",
          payload.fallbackNotice
        );
        showToast(
          isGemini
            ? "Gemini AI đã tách tin & điền tự động vào form!"
            : "Đã tự động chuyển sang bộ tách cục bộ & điền form!"
        );
        return;
      }

      const localParsed = parseFacebookJob(fbRawText);
      applyParsedResultToForm(
        localParsed,
        "⚡ Đã tách bằng bộ lọc cục bộ (fallback)",
        payload?.error || "Không gọi được Gemini AI, đã dùng bộ tách cục bộ."
      );
      showToast("Đã tách tin bằng bộ lọc dự phòng!");
    } catch {
      const localParsed = parseFacebookJob(fbRawText);
      applyParsedResultToForm(
        localParsed,
        "⚡ Đã tách bằng bộ lọc cục bộ (fallback)",
        "Lỗi mạng khi gọi Gemini AI, đã dùng bộ tách cục bộ."
      );
      showToast("Đã tách tin bằng bộ lọc dự phòng!");
    } finally {
      setIsParsingAi(false);
    }
  };

  const handleClearCreateParser = () => {
    setFbRawText("");
    setParseWarnings([]);
    setParseNotice("");
    setParseEngineLabel("");
    setCreateForm(DEFAULT_CREATE_FORM);
  };

  const handleUpdateApplicationStatus = async (
    appId: string,
    nextStatus: ApplicationStatus
  ) => {
    setBusyAppId(appId);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("applications")
        .update({ status: nextStatus })
        .eq("id", appId);

      if (error) {
        showToast(
          error.message.includes("status")
            ? "Vui lòng chạy supabase/migration_v3.sql để bật trạng thái đơn."
            : `Không thể cập nhật trạng thái: ${error.message}`,
          "error"
        );
        return;
      }

      setApplications((prev) =>
        prev.map((item) =>
          item.id === appId ? { ...item, status: nextStatus } : item
        )
      );
      showToast(
        `Đã chuyển trạng thái đơn sang "${APPLICATION_STATUS_META[nextStatus].label}".`
      );
    } catch {
      showToast("Lỗi kết nối khi cập nhật trạng thái đơn.", "error");
    } finally {
      setBusyAppId(null);
    }
  };

  const handleSaveQuickEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob || !editForm) return;

    setIsSavingEdit(true);
    try {
      const supabase = createClient();
      const basePayload = {
        title: editForm.title.trim(),
        company_name: editForm.company_name.trim(),
        salary_text: editForm.salary_text.trim(),
        zalo_phone: editForm.zalo_phone.replace(/\s+/g, ""),
        district: editForm.district,
        near_university: editForm.near_university,
        address: editForm.address.trim(),
        description: editForm.description.trim(),
        requirements: editForm.requirements.trim(),
      };
      const payload = {
        ...basePayload,
        deadline: editForm.deadline || null,
        screening_questions: normalizeScreeningQuestions(
          editForm.screening_questions
        ),
      };

      let { error } = await supabase
        .from("jobs")
        .update(payload)
        .eq("id", editingJob.id);

      let appliedPayload: typeof payload | typeof basePayload = payload;
      if (
        error &&
        (error.message.includes("deadline") ||
          error.message.includes("screening_questions"))
      ) {
        const retry = await supabase
          .from("jobs")
          .update(basePayload)
          .eq("id", editingJob.id);
        error = retry.error;
        appliedPayload = basePayload;
      }

      if (error) {
        showToast(`Không thể lưu chỉnh sửa: ${error.message}`, "error");
        return;
      }

      setJobs((prev) =>
        prev.map((item) =>
          item.id === editingJob.id ? { ...item, ...appliedPayload } : item
        )
      );
      setEditingJob(null);
      setEditForm(null);
      showToast("Đã lưu thông tin chỉnh sửa!");
    } catch {
      showToast("Lỗi kết nối khi lưu chỉnh sửa.", "error");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingJob) return;
    const target = deletingJob;
    setBusyJobId(target.id);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("jobs")
        .delete()
        .eq("id", target.id);

      if (error) {
        showToast(`Không thể xóa tin: ${error.message}`, "error");
        return;
      }

      setJobs((prev) => prev.filter((item) => item.id !== target.id));
      setDeletingJob(null);
      showToast("Đã xóa tin tuyển dụng khỏi hệ thống.");
    } catch {
      showToast("Lỗi kết nối khi xóa tin.", "error");
    } finally {
      setBusyJobId(null);
    }
  };

  const handleCopyFacebookPost = async (job: DbJobRow) => {
    const text = buildFacebookPostText(job, getSiteUrl());
    const copied = await copyToClipboard(text);
    if (copied) {
      showToast("Đã copy mẫu bài Facebook!");
    } else {
      showToast("Trình duyệt chặn copy tự động. Vui lòng thử lại.", "error");
    }
  };

  const handleCopyDailyDigestPost = async () => {
    const text = buildDailyDigestFacebookPost(jobs, getSiteUrl());
    const copied = await copyToClipboard(text);
    if (copied) {
      showToast("Đã copy link Bản tin hôm nay kèm mẫu bài FB!");
    } else {
      showToast("Trình duyệt chặn copy tự động. Vui lòng thử lại.", "error");
    }
  };

  const handleCopyApplicants = async (
    job: DbJobRow,
    list: AdminApplicationRow[]
  ) => {
    if (list.length === 0) return;
    const text = buildApplicantsSummaryText(job, list);
    const copied = await copyToClipboard(text);
    if (copied) {
      showToast(`Đã copy danh sách ${list.length} ứng viên gửi chủ quán!`);
    } else {
      showToast("Không thể copy danh sách.", "error");
    }
  };

  const activeModalApplicants = applicantsModalJob
    ? applicationsByJob.get(applicantsModalJob.id) ?? []
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-12">
      {/* ================= ADMIN STICKY TOP BAR ================= */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0D47A1] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate">
                Quản trị Việc làm SV Đà Nẵng
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setCreateForm(DEFAULT_CREATE_FORM);
                setFbRawText("");
                setParseWarnings([]);
                setParseNotice("");
                setParseEngineLabel("");
                setIsCreateModalOpen(true);
              }}
              className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-[#F58220] hover:bg-[#EA580C] text-white font-bold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Đăng tin nhanh</span>
              <span className="sm:hidden">Đăng tin</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex min-h-[44px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem trang chủ</span>
            </Link>

            <button
              type="button"
              onClick={handleRefresh}
              aria-label="Làm mới dữ liệu"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="min-h-[44px] px-3.5 sm:px-4 rounded-xl bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-800 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{isSigningOut ? "Đang thoát..." : "Đăng xuất"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================= TOAST NOTIFICATION ================= */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-auto z-50 flex justify-center sm:justify-end pointer-events-none"
        >
          <div
            className={`pointer-events-auto inline-flex items-center gap-2 px-4 py-3 rounded-2xl shadow-lg text-xs sm:text-sm font-bold text-white ${
              toast.type === "error" ? "bg-red-600" : "bg-slate-900"
            }`}
          >
            {toast.type === "error" ? (
              <XCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#4ADE80] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {/* ================= 4 QUICK STAT CARDS ================= */}
        <section
          aria-label="Thống kê nhanh"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {/* 1. Chờ duyệt (Nổi bật màu cam) */}
          <button
            type="button"
            onClick={() => setActiveTab("pending")}
            className={`text-left rounded-2xl p-4 border transition-all min-h-[92px] cursor-pointer ${
              activeTab === "pending"
                ? "bg-orange-50 border-[#F58220] ring-2 ring-orange-200"
                : "bg-orange-50/70 border-orange-200/80 hover:border-[#F58220]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#EA580C]">
                Tin chờ duyệt
              </span>
              <Clock className="w-4 h-4 text-[#F58220]" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-[#EA580C] mt-1.5">
              {pendingCount}
            </p>
          </button>

          {/* 2. Đang hiển thị */}
          <button
            type="button"
            onClick={() => setActiveTab("approved")}
            className={`text-left rounded-2xl p-4 border transition-all min-h-[92px] cursor-pointer ${
              activeTab === "approved"
                ? "bg-white border-[#0D47A1] ring-2 ring-blue-100"
                : "bg-white border-[#E2E8F0] hover:border-[#0D47A1]/50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">
                Tin đang hiển thị
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-[#0D47A1] mt-1.5">
              {approvedCount}
            </p>
          </button>

          {/* 3. Tổng đơn ứng tuyển */}
          <div className="bg-white rounded-2xl p-4 border border-[#E2E8F0] min-h-[92px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">
                Đơn ứng tuyển
              </span>
              <Users className="w-4 h-4 text-[#0D47A1]" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
              {applications.length}
            </p>
          </div>

          {/* 4. Tổng email đăng ký nhận tin */}
          <div className="bg-white rounded-2xl p-4 border border-[#E2E8F0] min-h-[92px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">
                Email nhận tin
              </span>
              <Mail className="w-4 h-4 text-[#1565C0]" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
              {subscribersCount}
            </p>
          </div>
        </section>

        {/* ================= DAILY DIGEST FB POST QUICK BAR ================= */}
        <section className="bg-gradient-to-r from-orange-50 to-amber-50/70 rounded-2xl border border-orange-200/80 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#F58220] text-white flex items-center justify-center shrink-0">
              <Newspaper className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                Đăng tổng hợp mỗi tối lên Group 100k thành viên
              </p>
              <p className="text-[11px] sm:text-xs text-slate-600 truncate">
                Gồm các tin đã duyệt mới nhất + link {getSiteUrl()}/ban-tin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/ban-tin"
              target="_blank"
              className="min-h-[44px] px-3.5 rounded-xl border border-orange-200 bg-white hover:bg-orange-50 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Xem bản tin</span>
            </Link>
            <button
              type="button"
              onClick={handleCopyDailyDigestPost}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#F58220] hover:bg-[#EA580C] active:scale-[0.98] text-white font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
            >
              <ClipboardCopy className="w-4 h-4 shrink-0" />
              <span>Copy link Bản tin hôm nay kèm mẫu bài FB</span>
            </button>
          </div>
        </section>

        {/* ================= SEARCH & 3 STATUS TABS ================= */}
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-3.5 sm:p-4 space-y-3">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên quán, tiêu đề, quận hoặc SĐT Zalo..."
              aria-label="Tìm kiếm tin tuyển dụng trong Admin"
              className="w-full min-h-[46px] pl-10 pr-10 py-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:border-[#0D47A1] outline-none text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Xóa từ khóa tìm kiếm"
                className="w-11 h-11 min-w-[44px] min-h-[44px] absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 4 Status Filter Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("pending")}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "pending"
                  ? "bg-[#F58220] text-white"
                  : "bg-[#F8FAFC] text-slate-700 hover:bg-slate-100 border border-[#E2E8F0]"
              }`}
            >
              <span>Chờ duyệt</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                  activeTab === "pending"
                    ? "bg-white/25 text-white"
                    : "bg-orange-100 text-[#EA580C]"
                }`}
              >
                {pendingCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("approved")}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "approved"
                  ? "bg-[#0D47A1] text-white"
                  : "bg-[#F8FAFC] text-slate-700 hover:bg-slate-100 border border-[#E2E8F0]"
              }`}
            >
              <span>Đang hiển thị</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                  activeTab === "approved"
                    ? "bg-white/25 text-white"
                    : "bg-blue-100 text-[#0D47A1]"
                }`}
              >
                {approvedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("closed")}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "closed"
                  ? "bg-slate-800 text-white"
                  : "bg-[#F8FAFC] text-slate-700 hover:bg-slate-100 border border-[#E2E8F0]"
              }`}
            >
              <span className="truncate">Đã đóng</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                  activeTab === "closed"
                    ? "bg-white/20 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {closedCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("reports")}
              className={`min-h-[44px] px-2.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === "reports"
                  ? "bg-red-600 text-white"
                  : "bg-[#F8FAFC] text-slate-700 hover:bg-red-50 border border-[#E2E8F0]"
              }`}
            >
              <Flag className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Báo cáo xấu</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none ${
                  activeTab === "reports"
                    ? "bg-white/25 text-white"
                    : pendingReportsCount > 0
                    ? "bg-red-100 text-red-700"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {pendingReportsCount}
              </span>
            </button>
          </div>
        </section>

        {/* ================= JOBS / REPORTS MANAGEMENT LIST ================= */}
        <section aria-label="Danh sách tin tuyển dụng quản trị" className="space-y-3.5">
          {activeTab === "reports" ? (
            groupedReportedJobs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
                <p className="text-sm sm:text-base font-bold text-slate-800">
                  {searchQuery
                    ? "Không tìm thấy báo cáo nào khớp với từ khóa."
                    : "Hiện chưa có báo cáo xấu nào từ người dùng."}
                </p>
              </div>
            ) : (
              groupedReportedJobs.map((group) => {
                const job = group.job;
                const isBusy = busyReportJobId === group.jobId;
                const jobCode = job
                  ? formatJobCode(job.job_code, job.id)
                  : group.jobId.slice(0, 8);

                return (
                  <article
                    key={group.jobId}
                    className={`bg-white rounded-2xl border p-4 sm:p-5 space-y-3.5 ${
                      group.pendingCount > 0
                        ? "border-red-200"
                        : "border-[#E2E8F0]"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          {group.pendingCount > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full">
                              <Flag className="w-3 h-3" />
                              {group.pendingCount} báo cáo chờ xử lý
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-green-50 text-[#16A34A] border border-green-200 px-2.5 py-0.5 rounded-full">
                              <CheckCircle2 className="w-3 h-3" />
                              Đã xử lý
                            </span>
                          )}

                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                            <Hash className="w-3 h-3 text-slate-400" />
                            {jobCode}
                          </span>

                          {job && (
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                job.status === "approved"
                                  ? "bg-green-50 text-[#16A34A]"
                                  : job.status === "pending"
                                  ? "bg-orange-50 text-[#EA580C]"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {job.status === "approved"
                                ? "Đang hiển thị"
                                : job.status === "pending"
                                ? "Đang tạm ẩn (Chờ duyệt)"
                                : "Đã đóng"}
                            </span>
                          )}

                          {job?.is_flagged && (
                            <span className="text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                              Tự động gắn cờ (≥ 3 báo cáo)
                            </span>
                          )}
                        </div>

                        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                          {job ? job.title : "Tin tuyển dụng không còn tồn tại"}
                        </h2>
                        {job && (
                          <p className="text-sm font-bold text-[#1565C0] mt-0.5">
                            {job.company_name} • {job.district}
                          </p>
                        )}
                      </div>

                      {job && job.status === "approved" && (
                        <Link
                          href={`/viec-lam/${job.id}`}
                          target="_blank"
                          className="min-h-[40px] px-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Xem tin</span>
                        </Link>
                      )}
                    </div>

                    <div className="space-y-2">
                      {group.reports.map((report) => (
                        <div
                          key={report.id}
                          className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-red-700">
                              Lý do: {report.reason}
                            </span>
                            <span className="text-slate-400">
                              {formatPostedAt(report.created_at)} •{" "}
                              {report.status === "pending"
                                ? "Chờ xử lý"
                                : "Đã xử lý"}
                            </span>
                          </div>
                          {report.note && (
                            <p className="text-slate-700 leading-relaxed">
                              Ghi chú: {report.note}
                            </p>
                          )}
                          {report.reporter_contact && (
                            <p className="text-slate-500">
                              Liên hệ người báo cáo: {report.reporter_contact}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>

                    {job && (
                      <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                        {group.pendingCount > 0 && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleHideReportedJob(job.id)}
                              className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <XCircle className="w-4 h-4" />
                              <span>Ẩn tin ngay</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleDismissJobReports(job.id)}
                              className="min-h-[44px] px-4 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Check className="w-4 h-4 text-[#16A34A]" />
                              <span>Bỏ qua báo cáo</span>
                            </button>
                          </>
                        )}

                        {job.status !== "approved" && (
                          <button
                            type="button"
                            disabled={busyJobId === job.id || isBusy}
                            onClick={() => handleUpdateStatus(job, "approved")}
                            className="min-h-[44px] px-3.5 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                            <span>Duyệt hiển thị lại</span>
                          </button>
                        )}
                      </div>
                    )}
                  </article>
                );
              })
            )
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center">
              <p className="text-sm sm:text-base font-bold text-slate-800">
                {searchQuery
                  ? "Không có tin nào khớp với từ khóa tìm kiếm"
                  : activeTab === "pending"
                  ? "Tuyệt vời! Hiện không còn tin nào đang chờ duyệt."
                  : activeTab === "approved"
                  ? "Chưa có tin nào đang hiển thị."
                  : "Chưa có tin nào đã đóng / hết hạn."}
              </p>
            </div>
          ) : (
            filteredJobs.map((job) => {
              const jobApplicants = applicationsByJob.get(job.id) ?? [];
              const isBusy = busyJobId === job.id;

              return (
                <article
                  key={job.id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-4 sm:p-5 space-y-3.5"
                >
                  {/* Top Info Row */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            job.status === "pending"
                              ? "bg-orange-50 text-[#EA580C] border border-orange-200"
                              : job.status === "approved"
                              ? "bg-green-50 text-[#16A34A] border border-green-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                        >
                          {job.status === "pending"
                            ? "Chờ duyệt"
                            : job.status === "approved"
                            ? "Đang hiển thị"
                            : "Đã đóng"}
                        </span>

                        <span className="text-[11px] font-semibold bg-[#EFF6FF] text-[#0D47A1] px-2.5 py-0.5 rounded-full">
                          {job.category}
                        </span>

                        <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">
                          <Hash className="w-3 h-3 text-slate-400" />
                          {formatJobCode(job.job_code, job.id)}
                        </span>

                        {job.is_vip && (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-bold bg-[#F58220] text-white px-2 py-0.5 rounded-full">
                            <Flame className="w-3 h-3 fill-current" />
                            VIP
                          </span>
                        )}

                        {job.is_verified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#16A34A] bg-green-50 px-2 py-0.5 rounded-full">
                            <BadgeCheck className="w-3 h-3" />
                            Đã xác thực
                          </span>
                        )}

                        {(job.is_flagged ||
                          (pendingReportsByJob.get(job.id)?.length ?? 0) > 0) && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full">
                            <Flag className="w-3 h-3" />
                            {pendingReportsByJob.get(job.id)?.length ?? 0} báo cáo xấu
                          </span>
                        )}
                      </div>

                      <h2 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                        {job.title}
                      </h2>

                      <p className="text-sm font-bold text-[#1565C0] mt-0.5">
                        {job.company_name}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-sm sm:text-base font-extrabold text-[#F58220]">
                        {job.salary_text}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatPostedAt(job.created_at)}
                      </p>
                    </div>
                  </div>

                  {/* Detail Meta Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/80 text-xs text-slate-600">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0D47A1] shrink-0 mt-0.5" />
                      <span>
                        <strong className="text-slate-800">{job.district}</strong>{" "}
                        • {job.address}
                      </span>
                    </p>
                    <p className="flex items-start gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#0D47A1] shrink-0 mt-0.5" />
                      <span>
                        {job.near_university === "Khác"
                          ? "Khu vực khác"
                          : `Gần ${job.near_university}`}{" "}
                        • Ca:{" "}
                        {job.shifts && job.shifts.length > 0
                          ? job.shifts.join(", ")
                          : "Linh hoạt"}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#0D47A1] shrink-0" />
                      <span>
                        Zalo liên hệ:{" "}
                        <a
                          href={`https://zalo.me/${job.zalo_phone}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#0D47A1] hover:underline"
                        >
                          {job.zalo_phone}
                        </a>
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5 flex-wrap">
                      <CalendarClock className="w-3.5 h-3.5 text-[#0D47A1] shrink-0" />
                      <span>
                        Hạn nộp:{" "}
                        <strong
                          className={
                            isDeadlineExpired(job.deadline)
                              ? "text-red-600"
                              : "text-slate-800"
                          }
                        >
                          {formatDeadlineDate(job.deadline) || "Chưa đặt"}
                        </strong>
                        {isDeadlineExpired(job.deadline) ? " (Hết hạn)" : ""}
                      </span>
                      <span className="text-slate-300">•</span>
                      <Eye className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        {(job.views_count ?? 0).toLocaleString("vi-VN")} lượt xem
                      </span>
                    </p>
                  </div>

                  {/* Verified & VIP Switches */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={job.is_verified}
                      disabled={isBusy}
                      onClick={() => handleToggleFlag(job, "is_verified")}
                      className={`min-h-[44px] px-3.5 rounded-xl border inline-flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        job.is_verified
                          ? "bg-green-50 border-[#16A34A] text-[#16A34A]"
                          : "bg-white border-[#E2E8F0] text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-9 h-5 rounded-full relative transition-colors ${
                          job.is_verified ? "bg-[#16A34A]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            job.is_verified ? "left-4" : "left-0.5"
                          }`}
                        />
                      </span>
                      <span>Đã xác thực</span>
                    </button>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={job.is_vip}
                      disabled={isBusy}
                      onClick={() => handleToggleFlag(job, "is_vip")}
                      className={`min-h-[44px] px-3.5 rounded-xl border inline-flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer ${
                        job.is_vip
                          ? "bg-orange-50 border-[#F58220] text-[#EA580C]"
                          : "bg-white border-[#E2E8F0] text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`w-9 h-5 rounded-full relative transition-colors ${
                          job.is_vip ? "bg-[#F58220]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                            job.is_vip ? "left-4" : "left-0.5"
                          }`}
                        />
                      </span>
                      <span>Ghim VIP</span>
                    </button>
                  </div>

                  {/* 1-Tap Action Buttons */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    {/* Duyệt tin / Đóng tin */}
                    {job.status !== "approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleUpdateStatus(job, "approved")}
                        className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-green-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                        <span>Duyệt tin</span>
                      </button>
                    )}

                    {job.status === "approved" && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleUpdateStatus(job, "closed")}
                        className="min-h-[44px] px-4 rounded-xl bg-slate-700 hover:bg-slate-800 disabled:opacity-60 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Đóng tin</span>
                      </button>
                    )}

                    {/* Copy bài đăng Group FB (Nổi bật) */}
                    <button
                      type="button"
                      onClick={() => handleCopyFacebookPost(job)}
                      className="min-h-[44px] px-4 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <ClipboardCopy className="w-4 h-4" />
                      <span>Copy bài đăng Group FB</span>
                    </button>

                    {/* Xem ứng viên */}
                    <button
                      type="button"
                      onClick={() => setApplicantsModalJob(job)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-[#0D47A1]/35 bg-[#EFF6FF] hover:bg-blue-100 text-[#0D47A1] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Users className="w-4 h-4" />
                      <span>Xem ứng viên ({jobApplicants.length})</span>
                    </button>

                    {/* Sửa nhanh */}
                    <button
                      type="button"
                      onClick={() => openQuickEdit(job)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Sửa nhanh</span>
                    </button>

                    {/* Xóa tin */}
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setDeletingJob(job)}
                      className="min-h-[44px] px-3.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Xóa tin</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>

      {/* ================= QUICK EDIT MODAL ================= */}
      {editingJob && editForm && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setEditingJob(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-edit-title"
        >
          <div
            className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h2
                id="quick-edit-title"
                className="text-base sm:text-lg font-extrabold text-[#0D47A1]"
              >
                Sửa nhanh tin tuyển dụng
              </h2>
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                aria-label="Đóng"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuickEdit} className="p-5 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tiêu đề công việc
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên quán / Công ty
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.company_name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, company_name: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mức lương
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.salary_text}
                    onChange={(e) =>
                      setEditForm({ ...editForm, salary_text: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    SĐT Zalo
                  </label>
                  <input
                    type="tel"
                    required
                    value={editForm.zalo_phone}
                    onChange={(e) =>
                      setEditForm({ ...editForm, zalo_phone: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quận
                  </label>
                  <select
                    value={editForm.district}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        district: e.target.value as District,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white outline-none focus:border-[#0D47A1]"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trường gần nhất
                  </label>
                  <select
                    value={editForm.near_university}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        near_university: e.target.value as UniversityOption,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white outline-none focus:border-[#0D47A1]"
                  >
                    {POST_JOB_UNIVERSITIES.map((uni) => (
                      <option key={uni} value={uni}>
                        {uni}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Địa chỉ chi tiết
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.address}
                    onChange={(e) =>
                      setEditForm({ ...editForm, address: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hạn nộp hồ sơ
                  </label>
                  <input
                    type="date"
                    value={editForm.deadline}
                    onChange={(e) =>
                      setEditForm({ ...editForm, deadline: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mô tả công việc
                </label>
                <textarea
                  rows={4}
                  required
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Yêu cầu ứng viên
                </label>
                <textarea
                  rows={2}
                  value={editForm.requirements}
                  onChange={(e) =>
                    setEditForm({ ...editForm, requirements: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <ScreeningQuestionsPicker
                compact
                value={editForm.screening_questions}
                onChange={(questions) =>
                  setEditForm({ ...editForm, screening_questions: questions })
                }
              />

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="flex-1 min-h-[48px] rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="flex-1 min-h-[48px] rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-60 text-white font-bold text-sm"
                >
                  {isSavingEdit ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= APPLICANTS DRAWER / MODAL ================= */}
      {applicantsModalJob && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setApplicantsModalJob(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="applicants-modal-title"
        >
          <div
            className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-100">
              <div className="min-w-0">
                <h2
                  id="applicants-modal-title"
                  className="text-base sm:text-lg font-extrabold text-slate-900"
                >
                  Ứng viên đã nộp ({activeModalApplicants.length})
                </h2>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  {applicantsModalJob.title} • {applicantsModalJob.company_name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplicantsModalJob(null)}
                aria-label="Đóng"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 flex items-center justify-center text-slate-600 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto space-y-3 flex-1">
              {activeModalApplicants.length === 0 ? (
                <div className="py-10 text-center">
                  <Users className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                  <p className="text-sm font-bold text-slate-700">
                    Chưa có sinh viên nào ứng tuyển tin này
                  </p>
                </div>
              ) : (
                activeModalApplicants.map((app) => {
                  const currentStatus: ApplicationStatus =
                    app.status === "viewed" ||
                    app.status === "contacted" ||
                    app.status === "closed"
                      ? app.status
                      : "sent";
                  const statusMeta = APPLICATION_STATUS_META[currentStatus];
                  const screeningEntries = Object.entries(
                    normalizeScreeningAnswers(app.screening_answers)
                  );
                  const isAppBusy = busyAppId === app.id;

                  return (
                    <div
                      key={app.id}
                      className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="text-sm font-extrabold text-slate-900">
                              {app.student_name}
                            </p>
                            <span
                              className={`inline-flex items-center gap-1 text-[10.5px] font-bold px-2 py-0.5 rounded-full border ${statusMeta.badgeClass}`}
                            >
                              {statusMeta.label}
                            </span>
                          </div>
                          <p className="text-xs font-semibold text-[#0D47A1] mt-0.5">
                            {app.university}
                          </p>
                        </div>
                        <span className="text-[11px] text-slate-400 shrink-0">
                          {formatPostedAt(app.created_at)}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        <strong className="text-slate-800">Ca rảnh:</strong>{" "}
                        {app.available_time}
                      </p>
                      <p className="text-xs text-slate-600">
                        <strong className="text-slate-800">SĐT / Zalo:</strong>{" "}
                        {app.student_phone}
                      </p>

                      {screeningEntries.length > 0 && (
                        <div className="rounded-xl bg-white border border-[#E2E8F0] p-2.5 space-y-1.5">
                          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                            Trả lời sàng lọc nhanh
                          </p>
                          {screeningEntries.map(([question, answer]) => {
                            const isYes = answer === "Có";
                            return (
                              <div
                                key={question}
                                className="flex items-start justify-between gap-2 text-xs"
                              >
                                <span className="text-slate-700 leading-snug">
                                  {question}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md font-extrabold text-[11px] shrink-0 ${
                                    isYes
                                      ? "bg-green-100 text-[#15803D]"
                                      : "bg-slate-200 text-slate-700"
                                  }`}
                                >
                                  {answer}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Quick 1-tap Status Switcher */}
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold text-slate-500">
                          Cập nhật trạng thái đơn:
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                          {APPLICATION_STATUS_OPTIONS.map((statusOption) => {
                            const optMeta =
                              APPLICATION_STATUS_META[statusOption];
                            const selected = currentStatus === statusOption;
                            return (
                              <button
                                key={statusOption}
                                type="button"
                                disabled={isAppBusy}
                                onClick={() =>
                                  handleUpdateApplicationStatus(
                                    app.id,
                                    statusOption
                                  )
                                }
                                className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer disabled:opacity-60 ${
                                  selected
                                    ? "bg-[#0D47A1] border-[#0D47A1] text-white"
                                    : "bg-white border-[#E2E8F0] text-slate-600 hover:border-[#0D47A1]"
                                }`}
                              >
                                {optMeta.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="pt-1 flex items-center gap-2">
                        <a
                          href={`tel:${app.student_phone.replace(/\s+/g, "")}`}
                          className="flex-1 min-h-[44px] rounded-xl bg-white border border-[#E2E8F0] text-slate-800 font-bold text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>Gọi điện</span>
                        </a>
                        <a
                          href={`https://zalo.me/${app.student_phone.replace(/\s+/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 min-h-[44px] rounded-xl bg-[#0D47A1] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Nhắn Zalo</span>
                        </a>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {activeModalApplicants.length > 0 && (
              <div className="p-4 border-t border-slate-100 bg-white">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyApplicants(
                      applicantsModalJob,
                      activeModalApplicants
                    )
                  }
                  className="w-full min-h-[48px] rounded-xl bg-[#F58220] hover:bg-[#EA580C] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ClipboardCopy className="w-4 h-4" />
                  <span>Copy danh sách gửi chủ quán</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= QUICK CREATE JOB MODAL ================= */}
      {isCreateModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setIsCreateModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-create-title"
        >
          <div
            className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
              <h2
                id="quick-create-title"
                className="text-base sm:text-lg font-extrabold text-[#0D47A1]"
              >
                Đăng tin nhanh (Admin)
              </h2>
              <button
                type="button"
                onClick={() => setIsCreateModalOpen(false)}
                aria-label="Đóng"
                className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateQuickJob} className="p-5 space-y-3.5">
              {/* Smart Facebook Post Parser Box */}
              <div className="rounded-2xl border border-blue-200/90 bg-gradient-to-br from-[#EFF6FF] to-slate-50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs sm:text-sm font-extrabold text-[#0D47A1] inline-flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-[#F58220] fill-[#F58220] shrink-0" />
                    <span>⚡ Dán bài Facebook để tách tin tự động</span>
                  </p>
                  <span className="text-[10.5px] font-bold text-[#0D47A1] bg-white border border-blue-200 px-2 py-0.5 rounded-full shrink-0">
                    Gemini AI + Dự phòng
                  </span>
                </div>

                <textarea
                  rows={4}
                  value={fbRawText}
                  onChange={(e) => setFbRawText(e.target.value)}
                  placeholder="Dán nguyên văn bài tuyển dụng copy từ Facebook vào đây (hỗ trợ dọn #hashtag, Xem thêm/Ẩn bớt, tách lương, SĐT Zalo, quận, ca làm, mô tả & yêu cầu)..."
                  aria-label="Nội dung bài Facebook gốc"
                  className="w-full px-3 py-2.5 rounded-xl border border-blue-200 bg-white focus:border-[#0D47A1] outline-none text-xs sm:text-sm leading-relaxed"
                />

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isParsingAi}
                    onClick={handleParseWithGeminiAi}
                    className="flex-1 sm:flex-none min-h-[42px] px-4 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] disabled:opacity-65 active:scale-[0.98] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Sparkles
                      className={`w-3.5 h-3.5 ${isParsingAi ? "animate-spin" : ""}`}
                    />
                    <span>
                      {isParsingAi
                        ? "Gemini AI đang tách..."
                        : "✨ Tách bằng Gemini AI"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isParsingAi}
                    onClick={handleParseFacebookPostLocal}
                    className="min-h-[42px] px-3.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 disabled:opacity-60 text-[#0D47A1] font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-[#F58220]" />
                    <span>Tách nhanh cục bộ</span>
                  </button>

                  <button
                    type="button"
                    disabled={isParsingAi}
                    onClick={handleClearCreateParser}
                    className="min-h-[42px] px-3.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Xóa trắng</span>
                  </button>
                </div>

                {parseEngineLabel && (
                  <p className="text-[11px] font-extrabold text-[#16A34A] bg-green-50 border border-green-200 rounded-xl px-3 py-1.5">
                    {parseEngineLabel}
                  </p>
                )}

                {parseWarnings.length > 0 && (
                  <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>
                      ⚠️ Bài gốc chưa có:{" "}
                      <strong className="font-extrabold">
                        {parseWarnings.join(", ")}
                      </strong>
                    </span>
                  </div>
                )}

                {parseNotice && (
                  <p className="text-[11px] font-semibold text-[#0D47A1] bg-white/80 border border-blue-100 rounded-xl px-3 py-1.5">
                    {parseNotice}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tên quán / doanh nghiệp *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.company_name}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        company_name: e.target.value,
                      })
                    }
                    placeholder="VD: Highland Coffee"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Danh mục *
                  </label>
                  <select
                    value={createForm.category}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        category: e.target.value as JobCategory,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white outline-none focus:border-[#0D47A1]"
                  >
                    {JOB_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Vị trí tuyển dụng *
                </label>
                <input
                  type="text"
                  required
                  value={createForm.title}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, title: e.target.value })
                  }
                  placeholder="VD: Nhân viên phục vụ ca tối"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mức lương *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.salary_text}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        salary_text: e.target.value,
                      })
                    }
                    placeholder="VD: 24.000 - 28.000đ/giờ"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    SĐT Zalo *
                  </label>
                  <input
                    type="tel"
                    required
                    value={createForm.zalo_phone}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        zalo_phone: e.target.value,
                      })
                    }
                    placeholder="VD: 0905123456"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quận
                  </label>
                  <select
                    value={createForm.district}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        district: e.target.value as District,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white outline-none focus:border-[#0D47A1]"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Trường gần nhất
                  </label>
                  <select
                    value={createForm.near_university}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        near_university: e.target.value as UniversityOption,
                      })
                    }
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#E2E8F0] text-sm bg-white outline-none focus:border-[#0D47A1]"
                  >
                    {POST_JOB_UNIVERSITIES.map((uni) => (
                      <option key={uni} value={uni}>
                        {uni}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <span className="block text-xs font-bold text-slate-700 mb-1">
                  Ca làm việc *
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SHIFTS.map((shift) => {
                    const checked = createForm.shifts.includes(shift);
                    return (
                      <button
                        key={shift}
                        type="button"
                        onClick={() =>
                          setCreateForm((prev) => ({
                            ...prev,
                            shifts: checked
                              ? prev.shifts.filter((s) => s !== shift)
                              : [...prev.shifts, shift],
                          }))
                        }
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                          checked
                            ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                            : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                        }`}
                      >
                        {shift}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Địa chỉ chi tiết *
                  </label>
                  <input
                    type="text"
                    required
                    value={createForm.address}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, address: e.target.value })
                    }
                    placeholder="VD: 120 Nguyễn Văn Linh, Hải Châu"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hạn nộp (mặc định +14 ngày)
                  </label>
                  <input
                    type="date"
                    value={createForm.deadline}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, deadline: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mô tả công việc *
                </label>
                <textarea
                  rows={3}
                  required
                  value={createForm.description}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Mô tả công việc, thời gian linh hoạt, quyền lợi..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Yêu cầu ứng viên
                </label>
                <textarea
                  rows={2}
                  value={createForm.requirements}
                  onChange={(e) =>
                    setCreateForm({
                      ...createForm,
                      requirements: e.target.value,
                    })
                  }
                  placeholder="VD: Sinh viên nhiệt tình, trung thực..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#0D47A1]"
                />
              </div>

              <ScreeningQuestionsPicker
                compact
                value={createForm.screening_questions}
                onChange={(questions) =>
                  setCreateForm({
                    ...createForm,
                    screening_questions: questions,
                  })
                }
              />

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createForm.publishNow}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        publishNow: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#0D47A1]"
                  />
                  <span>Duyệt hiển thị ngay</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createForm.is_verified}
                    onChange={(e) =>
                      setCreateForm({
                        ...createForm,
                        is_verified: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#16A34A]"
                  />
                  <span>Tích xanh xác thực</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={createForm.is_vip}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, is_vip: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#F58220]"
                  />
                  <span>Ghim VIP</span>
                </label>
              </div>

              <div className="pt-2 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="flex-1 min-h-[48px] rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isCreatingJob}
                  className="flex-1 min-h-[48px] rounded-xl bg-[#F58220] hover:bg-[#EA580C] disabled:opacity-60 text-white font-bold text-sm"
                >
                  {isCreatingJob ? "Đang đăng..." : "Đăng tin ngay"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= DELETE CONFIRMATION MODAL ================= */}
      {deletingJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4"
          onClick={() => setDeletingJob(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="delete-confirm-title"
              className="text-base font-extrabold text-slate-900"
            >
              Xác nhận xóa tin tuyển dụng?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Tin{" "}
              <strong className="text-slate-900">{deletingJob.title}</strong> (
              {deletingJob.company_name}) và các đơn ứng tuyển liên quan sẽ bị xóa vĩnh viễn.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingJob(null)}
                className="min-h-[44px] rounded-xl bg-slate-100 text-slate-700 font-bold text-sm"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={busyJobId === deletingJob.id}
                onClick={handleConfirmDelete}
                className="min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white font-bold text-sm"
              >
                {busyJobId === deletingJob.id ? "Đang xóa..." : "Xóa vĩnh viễn"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
