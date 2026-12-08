import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  formatJobCode,
  formatPostedAt,
  normalizeScreeningQuestions,
  type DbJobRow,
} from "@/lib/format";
import type {
  District,
  Job,
  JobCategory,
  ShiftType,
  UniversityOption,
} from "@/data/mockJobs";

export { formatPostedAt, type DbJobRow };

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

function splitLinesToBullets(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(/\r?\n+/)
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

function mapCategoryToWorkType(
  category: JobCategory
): Job["work_type"] {
  switch (category) {
    case "Thực tập sinh":
      return "Thực tập";
    case "Việc làm online":
      return "Online";
    case "Gia sư":
      return "Gia sư";
    case "CTV Marketing":
      return "CTV";
    case "Bán hàng":
    case "Part-time":
    default:
      return "Part-time";
  }
}

function mapCategoryToHashtags(category: JobCategory): string[] {
  switch (category) {
    case "Thực tập sinh":
      return ["Thực tập"];
    case "Việc làm online":
      return ["Online", "CTV"];
    case "Gia sư":
      return ["Gia sư", "Part-time"];
    case "CTV Marketing":
      return ["Marketing", "CTV", "Online"];
    case "Bán hàng":
      return ["Bán hàng", "Part-time"];
    case "Part-time":
    default:
      return ["Part-time"];
  }
}

export function mapDbJobToJob(row: DbJobRow): Job {
  const category = row.category as JobCategory;
  const nearUniversity = (row.near_university || "Khác") as UniversityOption;
  const shifts = (row.shifts || []) as ShiftType[];

  return {
    id: row.id,
    job_code: formatJobCode(row.job_code, row.id),
    title: row.title,
    company_name: row.company_name,
    company_logo: row.company_logo,
    brand_key: row.company_logo || "",
    category,
    categories: [category],
    work_type: mapCategoryToWorkType(category),
    hashtags: mapCategoryToHashtags(category),
    district: row.district as District,
    near_university: nearUniversity,
    distance_note:
      nearUniversity === "Khác"
        ? `Khu vực Quận ${row.district}, Đà Nẵng`
        : `Khu vực gần ${nearUniversity}, Quận ${row.district}`,
    address: row.address,
    salary: row.salary_text,
    shifts,
    shift_detail:
      shifts.length > 0
        ? `Các ca tuyển: ${shifts.join(" • ")}`
        : "Thỏa thuận theo lịch học của sinh viên",
    posted_at: formatPostedAt(row.created_at),
    created_at: row.created_at,
    deadline: row.deadline ?? null,
    views_count: typeof row.views_count === "number" ? row.views_count : 0,
    screening_questions: normalizeScreeningQuestions(row.screening_questions),
    is_vip: Boolean(row.is_vip),
    is_verified: Boolean(row.is_verified),
    zalo_phone: row.zalo_phone,
    vacancies: 2,
    description: splitLinesToBullets(row.description),
    requirements: splitLinesToBullets(row.requirements),
    benefits: [],
  };
}

export async function fetchApprovedJobs(): Promise<{
  jobs: Job[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return {
      jobs: [],
      error:
        "Chưa cấu hình biến môi trường Supabase trong file .env.local.",
    };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("status", "approved")
      .order("is_vip", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      return { jobs: [], error: error.message };
    }

    const uniqueRows = Array.from(
      new Map(((data ?? []) as DbJobRow[]).map((row) => [row.id, row])).values()
    );

    return {
      jobs: uniqueRows.map(mapDbJobToJob),
      error: null,
    };
  } catch (err) {
    return {
      jobs: [],
      error:
        err instanceof Error
          ? err.message
          : "Không thể kết nối đến Supabase.",
    };
  }
}

export async function fetchApprovedJobById(id: string): Promise<Job | null> {
  if (!isValidUuid(id)) {
    return null;
  }

  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", id)
      .eq("status", "approved")
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapDbJobToJob(data as DbJobRow);
  } catch {
    return null;
  }
}

export async function fetchRelatedJobs(
  job: Job,
  limit = 3
): Promise<Job[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("status", "approved")
      .neq("id", job.id)
      .order("is_vip", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(12);

    if (error || !data) {
      return [];
    }

    const mapped = (data as DbJobRow[]).map(mapDbJobToJob);
    const sameAreaOrCat = mapped.filter(
      (item) =>
        item.district === job.district || item.category === job.category
    );

    return (sameAreaOrCat.length > 0 ? sameAreaOrCat : mapped).slice(0, limit);
  } catch {
    return [];
  }
}

export async function fetchRecentApprovedJobs(days = 7): Promise<{
  jobs: Job[];
  error: string | null;
}> {
  if (!isSupabaseConfigured()) {
    return {
      jobs: [],
      error: "Chưa cấu hình biến môi trường Supabase trong file .env.local.",
    };
  }

  try {
    const sinceDate = new Date(Date.now() - days * 86400000).toISOString();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("status", "approved")
      .gte("created_at", sinceDate)
      .order("created_at", { ascending: false })
      .order("is_vip", { ascending: false });

    if (error) {
      return { jobs: [], error: error.message };
    }

    const uniqueRows = Array.from(
      new Map(((data ?? []) as DbJobRow[]).map((row) => [row.id, row])).values()
    );

    return {
      jobs: uniqueRows.map(mapDbJobToJob),
      error: null,
    };
  } catch (err) {
    return {
      jobs: [],
      error:
        err instanceof Error
          ? err.message
          : "Không thể kết nối đến Supabase.",
    };
  }
}
