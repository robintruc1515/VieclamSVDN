import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

type SubmitType = "job" | "application" | "report";

interface RateEntry {
  timestamps: number[];
  fingerprints: Map<string, number>;
}

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW: Record<SubmitType, number> = {
  job: 2,
  application: 3,
  report: 2,
};

const globalStore = globalThis as unknown as {
  __svdnSubmitRateLimit?: Map<string, RateEntry>;
};
const rateLimitStore =
  globalStore.__svdnSubmitRateLimit ?? new Map<string, RateEntry>();
if (!globalStore.__svdnSubmitRateLimit) {
  globalStore.__svdnSubmitRateLimit = rateLimitStore;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown-client";
}

function checkAndTrackServerRateLimit(
  key: string,
  type: SubmitType,
  fingerprint: string
): { allowed: boolean; message?: string; retryAfterSeconds?: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key) ?? {
    timestamps: [],
    fingerprints: new Map<string, number>(),
  };

  entry.timestamps = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);
  for (const [fp, ts] of entry.fingerprints.entries()) {
    if (now - ts >= WINDOW_MS) {
      entry.fingerprints.delete(fp);
    }
  }

  const dupTs = entry.fingerprints.get(fingerprint);
  if (dupTs && now - dupTs < WINDOW_MS) {
    const retry = Math.max(1, Math.ceil((WINDOW_MS - (now - dupTs)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: retry,
      message: `Nội dung này vừa được gửi trước đó. Vui lòng đợi ${retry} giây rồi thử lại.`,
    };
  }

  const maxAllowed = MAX_REQUESTS_PER_WINDOW[type];
  if (entry.timestamps.length >= maxAllowed) {
    const oldest = entry.timestamps[0] ?? now;
    const retry = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    return {
      allowed: false,
      retryAfterSeconds: retry,
      message: `Bạn thao tác quá nhanh. Vui lòng đợi ${retry} giây trước khi gửi tiếp.`,
    };
  }

  entry.timestamps.push(now);
  entry.fingerprints.set(fingerprint, now);
  rateLimitStore.set(key, entry);

  if (rateLimitStore.size > 1000) {
    for (const [storedKey, storedVal] of rateLimitStore.entries()) {
      const hasRecent = storedVal.timestamps.some((ts) => now - ts < WINDOW_MS);
      if (!hasRecent) {
        rateLimitStore.delete(storedKey);
      }
    }
  }

  return { allowed: true };
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Dữ liệu gửi lên không hợp lệ." },
        { status: 400 }
      );
    }

    const type = body.type;
    if (type !== "job" && type !== "application" && type !== "report") {
      return NextResponse.json(
        { error: "Loại biểu mẫu không hợp lệ." },
        { status: 400 }
      );
    }

    // Honeypot check: bot điền trường ẩn 'website' -> chặn âm thầm không lưu DB
    const honeypot =
      typeof body.website === "string" ? body.website.trim() : "";
    if (honeypot.length > 0) {
      return NextResponse.json({ ok: true, blockedByHoneypot: true });
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Chưa cấu hình kết nối cơ sở dữ liệu Supabase." },
        { status: 500 }
      );
    }

    const data =
      body.data && typeof body.data === "object"
        ? (body.data as Record<string, unknown>)
        : null;
    if (!data) {
      return NextResponse.json(
        { error: "Thiếu dữ liệu biểu mẫu." },
        { status: 400 }
      );
    }

    const clientIp = getClientIp(request);
    const rateKey = `${clientIp}:${type}`;
    const supabase = await createClient();

    if (type === "job") {
      const title = asTrimmedString(data.title, 180);
      const companyName = asTrimmedString(data.company_name, 140);
      const category = asTrimmedString(data.category, 60);
      const district = asTrimmedString(data.district, 60);
      const nearUniversity = asTrimmedString(data.near_university, 80) || "Khác";
      const salaryText = asTrimmedString(data.salary_text, 100);
      const address = asTrimmedString(data.address, 250);
      const description = asTrimmedString(data.description, 4000);
      const requirements = asTrimmedString(data.requirements, 2000);
      const zaloPhone = asTrimmedString(data.zalo_phone, 20).replace(
        /\s+/g,
        ""
      );
      const deadline = asTrimmedString(data.deadline, 20);
      const shifts = Array.isArray(data.shifts)
        ? data.shifts
            .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
            .slice(0, 8)
        : [];
      const screeningQuestions = Array.isArray(data.screening_questions)
        ? data.screening_questions
            .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
            .slice(0, 3)
        : [];

      if (
        !title ||
        !companyName ||
        !category ||
        !district ||
        !salaryText ||
        !address ||
        !description ||
        !/^(0|\+84)\d{8,10}$/.test(zaloPhone)
      ) {
        return NextResponse.json(
          { error: "Vui lòng điền đầy đủ các trường bắt buộc và SĐT Zalo hợp lệ." },
          { status: 400 }
        );
      }

      const fingerprint = `${companyName.toLowerCase()}|${title.toLowerCase()}|${zaloPhone}`;
      const rate = checkAndTrackServerRateLimit(rateKey, "job", fingerprint);
      if (!rate.allowed) {
        return NextResponse.json(
          { error: rate.message },
          {
            status: 429,
            headers: {
              "Retry-After": String(rate.retryAfterSeconds ?? 60),
            },
          }
        );
      }

      const basePayload = {
        title,
        company_name: companyName,
        category,
        district,
        near_university: nearUniversity,
        salary_text: salaryText,
        shifts,
        address,
        description,
        requirements,
        zalo_phone: zaloPhone,
        status: "pending",
        is_verified: false,
        is_vip: false,
      };
      const fullPayload = {
        ...basePayload,
        ...(deadline ? { deadline } : {}),
        ...(screeningQuestions.length > 0
          ? { screening_questions: screeningQuestions }
          : {}),
      };

      let { error: insertError } = await supabase
        .from("jobs")
        .insert(fullPayload);

      if (
        insertError &&
        (insertError.message.includes("deadline") ||
          insertError.message.includes("screening_questions"))
      ) {
        const retry = await supabase.from("jobs").insert(basePayload);
        insertError = retry.error;
      }

      if (insertError) {
        return NextResponse.json(
          { error: "Không thể gửi tin tuyển dụng lúc này. Vui lòng thử lại." },
          { status: 400 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    if (type === "application") {
      const jobId = asTrimmedString(data.job_id, 60);
      const studentName = asTrimmedString(data.student_name, 120);
      const studentPhone = asTrimmedString(data.student_phone, 20).replace(
        /\s+/g,
        ""
      );
      const university = asTrimmedString(data.university, 120);
      const availableTime = asTrimmedString(data.available_time, 200);
      const screeningAnswers =
        data.screening_answers && typeof data.screening_answers === "object"
          ? data.screening_answers
          : {};

      if (
        !jobId ||
        !studentName ||
        !university ||
        !availableTime ||
        !/^(0|\+84)\d{8,10}$/.test(studentPhone)
      ) {
        return NextResponse.json(
          { error: "Vui lòng nhập đầy đủ thông tin và SĐT / Zalo hợp lệ." },
          { status: 400 }
        );
      }

      const fingerprint = `${jobId}|${studentPhone}`;
      const rate = checkAndTrackServerRateLimit(
        rateKey,
        "application",
        fingerprint
      );
      if (!rate.allowed) {
        return NextResponse.json(
          { error: rate.message },
          {
            status: 429,
            headers: {
              "Retry-After": String(rate.retryAfterSeconds ?? 60),
            },
          }
        );
      }

      const basePayload = {
        job_id: jobId,
        student_name: studentName,
        student_phone: studentPhone,
        university,
        available_time: availableTime,
      };
      const fullPayload = {
        ...basePayload,
        screening_answers: screeningAnswers,
        status: "sent",
      };

      let { error: insertError } = await supabase
        .from("applications")
        .insert(fullPayload);

      if (
        insertError &&
        (insertError.message.includes("screening_answers") ||
          insertError.message.includes("status"))
      ) {
        const retry = await supabase.from("applications").insert(basePayload);
        insertError = retry.error;
      }

      if (insertError) {
        return NextResponse.json(
          { error: "Không thể gửi hồ sơ lúc này. Vui lòng thử lại sau." },
          { status: 400 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // type === "report"
    const jobId = asTrimmedString(data.job_id, 60);
    const reason = asTrimmedString(data.reason, 120);
    const note = asTrimmedString(data.note, 800);
    const reporterContact = asTrimmedString(data.reporter_contact, 100);

    if (!jobId || !reason) {
      return NextResponse.json(
        { error: "Vui lòng chọn lý do báo cáo." },
        { status: 400 }
      );
    }

    const fingerprint = `${jobId}|${reason.toLowerCase()}|${note.toLowerCase()}`;
    const rate = checkAndTrackServerRateLimit(rateKey, "report", fingerprint);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: rate.message },
        {
          status: 429,
          headers: {
            "Retry-After": String(rate.retryAfterSeconds ?? 60),
          },
        }
      );
    }

    const { error: insertError } = await supabase.from("job_reports").insert({
      job_id: jobId,
      reason,
      note,
      reporter_contact: reporterContact,
      status: "pending",
    });

    if (insertError) {
      return NextResponse.json(
        { error: "Không thể gửi báo cáo lúc này. Vui lòng thử lại sau." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Lỗi xử lý yêu cầu. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
