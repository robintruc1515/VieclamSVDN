import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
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
import { createClient } from "@/lib/supabase/server";
import { isAdminEmail } from "@/lib/auth";
import { parseFacebookJob, type ParsedFacebookJob } from "@/lib/parseFacebookJob";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AiParsedJobJson {
  title?: unknown;
  company_name?: unknown;
  category?: unknown;
  district?: unknown;
  is_remote?: unknown;
  near_university?: unknown;
  salary_text?: unknown;
  shifts?: unknown;
  address?: unknown;
  zalo_phone?: unknown;
  description?: unknown;
  requirements?: unknown;
}

function sanitizePhone(raw: unknown): string {
  if (typeof raw !== "string") return "";
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("84") && digits.length >= 10) {
    digits = `0${digits.slice(2)}`;
  }
  return /^0\d{9,10}$/.test(digits) ? digits : "";
}

function sanitizeCategory(raw: unknown, fallback: JobCategory): JobCategory {
  if (
    typeof raw === "string" &&
    (JOB_CATEGORIES as readonly string[]).includes(raw)
  ) {
    return raw as JobCategory;
  }
  return fallback;
}

function sanitizeDistrict(
  raw: unknown,
  fallback: District | ""
): District | "" {
  if (
    typeof raw === "string" &&
    (DISTRICTS as readonly string[]).includes(raw)
  ) {
    return raw as District;
  }
  return fallback;
}

function sanitizeUniversity(
  raw: unknown,
  fallback: UniversityOption
): UniversityOption {
  if (
    typeof raw === "string" &&
    (POST_JOB_UNIVERSITIES as readonly string[]).includes(raw)
  ) {
    return raw as UniversityOption;
  }
  return fallback;
}

function sanitizeShifts(raw: unknown, fallback: ShiftType[]): ShiftType[] {
  if (!Array.isArray(raw)) return fallback;
  const filtered = raw.filter(
    (item): item is ShiftType =>
      typeof item === "string" && (SHIFTS as readonly string[]).includes(item)
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : fallback;
}

function buildParsedFromAi(
  aiJson: AiParsedJobJson,
  fallback: ParsedFacebookJob
): ParsedFacebookJob {
  const title =
    typeof aiJson.title === "string" && aiJson.title.trim()
      ? aiJson.title.trim()
      : fallback.title;
  const company_name =
    typeof aiJson.company_name === "string" && aiJson.company_name.trim()
      ? aiJson.company_name.trim()
      : fallback.company_name;
  const category = sanitizeCategory(aiJson.category, fallback.category);
  const is_remote =
    typeof aiJson.is_remote === "boolean"
      ? aiJson.is_remote
      : fallback.is_remote;
  const district = sanitizeDistrict(aiJson.district, fallback.district);
  const near_university = sanitizeUniversity(
    aiJson.near_university,
    fallback.near_university
  );
  const salary_text =
    typeof aiJson.salary_text === "string" && aiJson.salary_text.trim()
      ? aiJson.salary_text.trim()
      : fallback.salary_text || "Thỏa thuận";
  const shifts = sanitizeShifts(aiJson.shifts, fallback.shifts);
  const address =
    typeof aiJson.address === "string" && aiJson.address.trim()
      ? aiJson.address.trim()
      : fallback.address;
  const zalo_phone = sanitizePhone(aiJson.zalo_phone) || fallback.zalo_phone;
  const description =
    typeof aiJson.description === "string" && aiJson.description.trim()
      ? aiJson.description.trim()
      : fallback.description;
  const requirements =
    typeof aiJson.requirements === "string" && aiJson.requirements.trim()
      ? aiJson.requirements.trim()
      : fallback.requirements;

  const missing_fields: string[] = [];
  if (!title) missing_fields.push("Vị trí tuyển dụng");
  if (!company_name) missing_fields.push("Tên quán/công ty");
  if (!zalo_phone) missing_fields.push("Số Zalo liên hệ");
  if (!address) missing_fields.push("Địa chỉ chi tiết");
  if (!district && !is_remote) missing_fields.push("Quận tại Đà Nẵng");
  if (!description) missing_fields.push("Mô tả công việc");

  return {
    ...fallback,
    title,
    company_name,
    category,
    district,
    district_label: district || (is_remote ? "Remote" : ""),
    is_remote,
    near_university,
    salary_text,
    shifts,
    address,
    zalo_phone,
    description,
    requirements,
    missing_fields,
  };
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Chưa đăng nhập tài khoản quản trị." },
        { status: 401 }
      );
    }

    if (!isAdminEmail(user.email)) {
      return NextResponse.json(
        { error: "403 Forbidden: Tài khoản không có quyền quản trị." },
        { status: 403 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      rawText?: unknown;
    } | null;
    const rawText =
      typeof body?.rawText === "string" ? body.rawText.trim() : "";

    if (!rawText) {
      return NextResponse.json(
        { error: "Vui lòng nhập nội dung bài tuyển dụng." },
        { status: 400 }
      );
    }

    if (rawText.length > 15000) {
      return NextResponse.json(
        { error: "Nội dung bài đăng quá dài (tối đa 15.000 ký tự)." },
        { status: 400 }
      );
    }

    const fallbackParsed = parseFacebookJob(rawText);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        parsed: fallbackParsed,
        engine: "fallback",
        fallbackNotice:
          "Chưa cấu hình GEMINI_API_KEY phía server, đã tách bằng bộ lọc cục bộ.",
      });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        store: false,
        system_instruction:
          "Bạn là biên tập viên tuyển dụng cho website sinh viên Đà Nẵng (svdanang.vn). Hãy phân tích bài đăng tuyển dụng từ Facebook và xuất JSON đúng schema. Bỏ chữ rác ('Xem thêm', 'Ẩn bớt', 'See more', 'See less') và bỏ toàn bộ #hashtag. Chuẩn hóa SĐT Việt Nam thành 10 số liền nhau (VD 0905123456). Với description và requirements, tách rõ ràng từng ý bắt đầu bằng '- '. Nếu không ghi lương thì để 'Thỏa thuận'. Trường nào bài gốc hoàn toàn không có thì để chuỗi rỗng ''.",
        input: fallbackParsed.cleaned_text || rawText,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: {
                type: "string",
                description:
                  "Tiêu đề vị trí cần tuyển gọn gàng, viết hoa chữ cái đầu tự nhiên, không emoji hay chữ TUYỂN DỤNG thừa",
              },
              company_name: {
                type: "string",
                description:
                  "Tên quán, cửa hàng, trung tâm hoặc công ty; để rỗng nếu bài không nêu",
              },
              category: {
                type: "string",
                enum: [...JOB_CATEGORIES],
                description: "Danh mục công việc phù hợp nhất",
              },
              district: {
                type: "string",
                enum: [...DISTRICTS, ""],
                description:
                  "Quận/huyện tại Đà Nẵng nếu xác định được, hoặc '' nếu không nêu / làm online từ xa",
              },
              is_remote: {
                type: "boolean",
                description: "true nếu bài ghi làm Online, Remote hoặc tại nhà",
              },
              near_university: {
                type: "string",
                enum: [...POST_JOB_UNIVERSITIES],
                description:
                  "Trường ĐH tại Đà Nẵng gần nơi làm việc nhất, mặc định 'Khác'",
              },
              salary_text: {
                type: "string",
                description: "Mức lương trích xuất được hoặc 'Thỏa thuận'",
              },
              shifts: {
                type: "array",
                items: {
                  type: "string",
                  enum: [...SHIFTS],
                },
                description: "Danh sách các ca làm việc phù hợp xuất hiện trong bài",
              },
              address: {
                type: "string",
                description:
                  "Địa chỉ làm việc cụ thể; nếu Remote/Online không có địa chỉ thì ghi 'Làm việc Online / Remote'",
              },
              zalo_phone: {
                type: "string",
                description:
                  "SĐT Zalo Việt Nam chuẩn 10 số liền nhau (VD 0905123456) hoặc '' nếu không có",
              },
              description: {
                type: "string",
                description:
                  "Mô tả công việc, ca làm, quyền lợi (mỗi dòng bắt đầu bằng '- ')",
              },
              requirements: {
                type: "string",
                description:
                  "Yêu cầu ứng viên (mỗi dòng bắt đầu bằng '- '), hoặc '' nếu bài không ghi",
              },
            },
            required: [
              "title",
              "company_name",
              "category",
              "district",
              "is_remote",
              "near_university",
              "salary_text",
              "shifts",
              "address",
              "zalo_phone",
              "description",
              "requirements",
            ],
          },
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        throw new Error("Empty Gemini output_text");
      }

      const aiJson = JSON.parse(outputText) as AiParsedJobJson;
      const parsed = buildParsedFromAi(aiJson, fallbackParsed);

      return NextResponse.json({
        parsed,
        engine: "gemini",
        model: "gemini-3.5-flash-lite",
      });
    } catch {
      return NextResponse.json({
        parsed: fallbackParsed,
        engine: "fallback",
        fallbackNotice:
          "Gemini AI tạm thời gián đoạn, hệ thống đã tự chuyển sang bộ tách cục bộ.",
      });
    }
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý yêu cầu tách tin lúc này." },
      { status: 500 }
    );
  }
}
