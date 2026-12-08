import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  DISTRICTS,
  JOB_CATEGORIES,
  SHIFTS,
  UNIVERSITIES,
  type District,
  type JobCategory,
  type ShiftType,
  type University,
} from "@/data/mockJobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const AI_TIMEOUT_MS = 4000;

export interface AiSearchResult {
  keyword: string | null;
  district: District | null;
  near_university: University | null;
  category: JobCategory | null;
  shift: ShiftType | null;
  transparent_salary: boolean;
  summary_vietnamese: string;
  fallback?: boolean;
}

function buildFallbackResult(query: string): AiSearchResult {
  return {
    keyword: query || null,
    district: null,
    near_university: null,
    category: null,
    shift: null,
    transparent_salary: false,
    summary_vietnamese: "",
    fallback: true,
  };
}

function sanitizeShift(raw: unknown): ShiftType | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if ((SHIFTS as readonly string[]).includes(trimmed)) {
    return trimmed as ShiftType;
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes("xoay") || lower.includes("linh hoạt")) {
    return "Xoay ca/Linh hoạt";
  }
  if (lower.includes("thời vụ") || lower.includes("sự kiện")) {
    return "Thời vụ/Sự kiện";
  }
  if (lower.includes("sáng")) return "Ca sáng";
  if (lower.includes("chiều")) return "Ca chiều";
  if (lower.includes("tối")) return "Ca tối";
  return null;
}

function sanitizeDistrict(raw: unknown): District | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if ((DISTRICTS as readonly string[]).includes(trimmed)) {
    return trimmed as District;
  }
  const lower = trimmed.toLowerCase();
  for (const d of DISTRICTS) {
    if (lower.includes(d.toLowerCase())) {
      return d;
    }
  }
  return null;
}

function sanitizeUniversity(raw: unknown): University | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if ((UNIVERSITIES as readonly string[]).includes(trimmed)) {
    return trimmed as University;
  }
  const lower = trimmed.toLowerCase();
  if (lower.includes("bách khoa")) return "ĐH Bách Khoa";
  if (lower.includes("kinh tế")) return "ĐH Kinh Tế";
  if (lower.includes("duy tân")) return "ĐH Duy Tân";
  if (lower.includes("sư phạm")) return "ĐH Sư Phạm";
  if (lower.includes("fpt")) return "ĐH FPT";
  if (lower.includes("ngoại ngữ")) return "ĐH Ngoại Ngữ";
  return null;
}

function sanitizeCategory(raw: unknown): JobCategory | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return (JOB_CATEGORIES as readonly string[]).includes(trimmed)
    ? (trimmed as JobCategory)
    : null;
}

function buildFallbackSummary(
  parsed: Omit<AiSearchResult, "summary_vietnamese">
): string {
  const parts: string[] = [];
  if (parsed.keyword) parts.push(`việc "${parsed.keyword}"`);
  else if (parsed.category) parts.push(`nhóm ${parsed.category}`);
  else parts.push("việc làm");

  if (parsed.shift) parts.push(parsed.shift.toLowerCase());
  if (parsed.near_university) parts.push(`gần ${parsed.near_university}`);
  if (parsed.district) parts.push(`Quận ${parsed.district}`);
  if (parsed.transparent_salary) parts.push("công khai lương");

  return `Đang lọc ${parts.join(", ")}`;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      query?: unknown;
    } | null;
    const query = typeof body?.query === "string" ? body.query.trim() : "";

    if (!query) {
      return NextResponse.json(
        { error: "Vui lòng nhập nhu cầu tìm việc." },
        { status: 400 }
      );
    }

    if (query.length > 500) {
      return NextResponse.json(
        { error: "Câu tìm kiếm quá dài (tối đa 500 ký tự)." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(buildFallbackResult(query));
    }

    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    try {
      const ai = new GoogleGenAI({ apiKey });

      const aiCallPromise = ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        store: false,
        generation_config: {
          thinking_level: "minimal",
          max_output_tokens: 250,
        },
        system_instruction:
          "Bạn là bộ phân tích tìm kiếm việc làm sinh viên Đà Nẵng (svdanang.vn). Phân tích câu tiếng Việt tự nhiên và trả về DUY NHẤT JSON đúng schema. Quy tắc: 1) `keyword`: chỉ giữ từ khóa vị trí/ngành ngắn 1-2 từ (VD: 'pha chế', 'phục vụ', 'gia sư', 'bán hàng', 'frontend', 'tiktok') hoặc '' nếu câu không nêu nghề cụ thể; KHÔNG lặp lại quận, trường, ca làm hay lương vào `keyword`. 2) `district`: chọn 1 trong 7 quận Đà Nẵng hoặc ''. 3) `near_university`: chọn 1 trong 6 trường ĐH Đà Nẵng hoặc ''. 4) `category`: chọn 1 danh mục phù hợp hoặc ''. 5) `shift`: chọn 1 ca làm phù hợp hoặc ''. 6) `transparent_salary`: true nếu câu có nhắc mức lương cụ thể hoặc nói không thỏa thuận; ngược lại false. 7) `summary_vietnamese`: đúng 1 câu ngắn 10-15 chữ mở đầu bằng 'Đang lọc...' xác nhận AI đã hiểu gì.",
        input: query,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              keyword: { type: "string" },
              district: {
                type: "string",
                enum: [...DISTRICTS, ""],
              },
              near_university: {
                type: "string",
                enum: [...UNIVERSITIES, ""],
              },
              category: {
                type: "string",
                enum: [...JOB_CATEGORIES, ""],
              },
              shift: {
                type: "string",
                enum: [...SHIFTS, ""],
              },
              transparent_salary: { type: "boolean" },
              summary_vietnamese: { type: "string" },
            },
            required: [
              "keyword",
              "district",
              "near_university",
              "category",
              "shift",
              "transparent_salary",
              "summary_vietnamese",
            ],
          },
        },
      });

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          reject(new Error("AI_SEARCH_TIMEOUT"));
        }, AI_TIMEOUT_MS);
      });

      const interaction = await Promise.race([aiCallPromise, timeoutPromise]);
      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        return NextResponse.json(buildFallbackResult(query));
      }

      const rawJson = JSON.parse(outputText) as Record<string, unknown>;

      const parsedBase = {
        keyword:
          typeof rawJson.keyword === "string" && rawJson.keyword.trim()
            ? rawJson.keyword.trim()
            : null,
        district: sanitizeDistrict(rawJson.district),
        near_university: sanitizeUniversity(rawJson.near_university),
        category: sanitizeCategory(rawJson.category),
        shift: sanitizeShift(rawJson.shift),
        transparent_salary: Boolean(rawJson.transparent_salary),
      };

      const summary =
        typeof rawJson.summary_vietnamese === "string" &&
        rawJson.summary_vietnamese.trim()
          ? rawJson.summary_vietnamese.trim()
          : buildFallbackSummary(parsedBase);

      const result: AiSearchResult = {
        ...parsedBase,
        summary_vietnamese: summary,
        fallback: false,
      };

      return NextResponse.json(result);
    } catch {
      return NextResponse.json(buildFallbackResult(query));
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  } catch {
    return NextResponse.json(buildFallbackResult(""));
  }
}
