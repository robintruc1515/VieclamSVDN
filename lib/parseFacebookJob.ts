import type {
  District,
  JobCategory,
  ShiftType,
  UniversityOption,
} from "@/data/mockJobs";

export interface ParsedFacebookJob {
  cleaned_text: string;
  title: string;
  company_name: string;
  category: JobCategory;
  district: District | "";
  district_label: District | "Remote" | "";
  is_remote: boolean;
  near_university: UniversityOption;
  detected_university_note: string;
  salary_text: string;
  shifts: ShiftType[];
  detected_work_modes: string[];
  address: string;
  zalo_phone: string;
  description: string;
  requirements: string;
  missing_fields: string[];
}

const KNOWN_ACRONYMS = new Set([
  "CSKH",
  "CTV",
  "F&B",
  "IT",
  "HR",
  "POS",
  "SEO",
  "UI",
  "UX",
  "UI/UX",
  "QA",
  "QC",
  "FPT",
  "ACB",
  "PR",
  "MC",
  "SV",
  "ĐN",
  "TNHH",
  "JSC",
  "B2B",
  "B2C",
  "KTX",
  "ĐH",
  "CĐ",
  "VKU",
  "KOL",
  "KOC",
  "CRM",
]);

function normalizeFold(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

function stripLeadingSymbols(text: string): string {
  return text
    .replace(
      /^[\s\-–—•*+👉✅✔🔥📢⚡🌟💥🎯💼📍🚀🎉📌🔸🔹⭐💰💵⏰🏪🏢🏠🎓📞📱🔗👉🏼✨❗⚠️]+/u,
      ""
    )
    .trim();
}

function cleanFacebookText(rawText: string): string {
  let cleaned = rawText.replace(/\r\n?/g, "\n");

  // Xóa các chữ rác Facebook ở đầu/cuối bài hoặc cuối dòng
  cleaned = cleaned
    .replace(/(?:\.{2,}|…)?\s*(?:Xem thêm|Ẩn bớt|See more|See less)\s*$/gim, "")
    .replace(/^\s*(?:Xem thêm|Ẩn bớt|See more|See less)\s*$/gim, "")
    .replace(/^\s*(?:Xem thêm|Ẩn bớt|See more|See less)\s+/gim, "");

  // Xóa toàn bộ hashtag (#tuyendung, #danang, #ViecLamSinhVien...)
  cleaned = cleaned.replace(/(^|\s)#[\p{L}\p{N}_-]+/gu, "$1");

  // Chuẩn hóa khoảng trắng và xuống dòng thừa (tối đa 2 dòng liên tiếp)
  cleaned = cleaned
    .split("\n")
    .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return cleaned;
}

function formatTitleCaseSmart(input: string): string {
  const letters = input.match(/[A-Za-zÀ-ỹ]/g) ?? [];
  const isAllUpper =
    letters.length >= 2 && input === input.toUpperCase();

  if (!isAllUpper) {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }

  return input
    .split(/\s+/)
    .map((word) => {
      const bare = word.replace(/^[(["']+|[\]),.!?:;"']+$/g, "");
      if (KNOWN_ACRONYMS.has(bare.toUpperCase())) {
        return word.toUpperCase();
      }
      if (bare.toUpperCase() === "TIKTOK") {
        return word.replace(/tiktok/i, "TikTok");
      }
      const lower = word.toLowerCase();
      return lower.replace(/[a-zà-ỹ]/i, (ch) => ch.toUpperCase());
    })
    .join(" ");
}

function extractTitle(lines: string[]): string {
  if (lines.length === 0) return "";

  let candidate = "";
  for (const line of lines) {
    const stripped = stripLeadingSymbols(line);
    if (!stripped) continue;
    // Bỏ qua dòng chỉ chứa tên công ty có nhãn rõ ràng nếu dòng sau là tiêu đề? Không, thường dòng đầu là tiêu đề.
    candidate = stripped;
    break;
  }

  if (!candidate) return "";

  // Xóa cụm mở đầu trong ngoặc vuông [TUYỂN DỤNG], [GẤP], [ĐÀ NẴNG]...
  candidate = candidate.replace(/^(?:\[[^\]]{1,35}\]\s*)+/i, "").trim();

  // Xóa tiền tố tuyển dụng phổ biến
  candidate = candidate
    .replace(
      /^(?:TIN\s+)?(?:TUYỂN\s+DỤNG\s+GẤP|TUYỂN\s+DỤNG|TUYỂN\s+GẤP|CẦN\s+TUYỂN|THÔNG\s+BÁO\s+TUYỂN\s+DỤNG|GẤP|HOT)\s*[:\-–—|]*\s*/i,
      ""
    )
    .trim();

  // Nếu dòng đầu chỉ có mỗi chữ "TUYỂN DỤNG" -> thử lấy dòng thứ 2
  if (!candidate && lines.length > 1) {
    candidate = stripLeadingSymbols(lines[1])
      .replace(/^(?:\[[^\]]{1,35}\]\s*)+/i, "")
      .trim();
  }

  return candidate ? formatTitleCaseSmart(candidate) : "";
}

function extractZaloPhone(text: string): string {
  const phoneRegex =
    /(?:^|[^\d])((?:\+?84|0)[\s.\-]*(?:3|5|7|8|9|2)(?:[\s.\-]*\d){8,9})(?!\d)/g;

  const matches: string[] = [];
  let match: RegExpExecArray | null = phoneRegex.exec(text);
  while (match !== null) {
    let digits = match[1].replace(/\D/g, "");
    if (digits.startsWith("84") && digits.length >= 10) {
      digits = `0${digits.slice(2)}`;
    }
    if (/^0\d{9}$/.test(digits)) {
      return digits;
    }
    if (/^02\d{9}$/.test(digits)) {
      matches.push(digits);
    }
    match = phoneRegex.exec(text);
  }

  return matches[0] ?? "";
}

function extractSalaryText(lines: string[], fullText: string): string {
  // 1. Ưu tiên dòng có nhãn lương rõ ràng
  for (const line of lines) {
    const clean = stripLeadingSymbols(line);
    const labelMatch = clean.match(
      /^(?:mức\s+lương|lương(?:\s+cơ\s+bản|\s+khởi\s+điểm)?|thu\s+nhập|salary)\s*[:\-–]\s*(.+)$/i
    );
    if (labelMatch?.[1]) {
      const val = labelMatch[1].trim();
      if (val && !/^0\d{8,10}$/.test(val.replace(/\D/g, ""))) {
        return val;
      }
    }
  }

  // 2. Regex tìm các mẫu lương phổ biến trong nội dung
  const salaryPatterns: RegExp[] = [
    /(?:up\s*to|tới|lên\s*đến)?\s*\d+(?:[.,]\d+)?\s*(?:-|–|~|đến)\s*\d+(?:[.,]\d+)?\s*(?:k|nghìn|ngàn|tr|triệu|trieu|đ|vnd|usd|\$)(?:\s*\/\s*(?:h|giờ|gio|buổi|buoi|ca|tháng|thang|ngày|ngay|tuần|tuan))?/i,
    /(?:từ|from|up\s*to)?\s*(?:\$\s*\d+(?:[.,]\d+)?|\d+(?:[.,]\d+)?\s*(?:\$|usd))/i,
    /(?:từ|trên|chỉ\s*từ)?\s*\d+(?:[.,]\d+)?\s*(?:k|nghìn|ngàn|tr|triệu|trieu|đ|vnd)\s*\/\s*(?:h|giờ|gio|buổi|buoi|ca|tháng|thang|ngày|ngay)/i,
    /(?:từ|trên)?\s*\d+(?:[.,]\d+)?\s*(?:tr|triệu|trieu)\b/i,
    /(?:lương|thu\s+nhập)\s+(?:thỏa\s+thuận|thoả\s+thuận|trao\s+đổi|cạnh\s+tranh)/i,
  ];

  for (const pattern of salaryPatterns) {
    const m = fullText.match(pattern);
    if (m?.[0]) {
      return m[0].replace(/\s+/g, " ").trim();
    }
  }

  return "Thỏa thuận";
}

function detectDistrictAndRemote(text: string): {
  district: District | "";
  district_label: District | "Remote" | "";
  is_remote: boolean;
} {
  const norm = normalizeFold(text);

  const isRemote =
    /\b(?:remote|wfh|work from home|lam viec tu xa|lam online|viec lam online|lam tai nha)\b/.test(
      norm
    );

  const districtKeywords: { district: District; keywords: string[] }[] = [
    {
      district: "Hải Châu",
      keywords: [
        "hai chau",
        "bach dang",
        "le duan",
        "nguyen van linh",
        "phan chau trinh",
        "hoa cuong",
        "thach thang",
        "hai phong",
      ],
    },
    {
      district: "Thanh Khê",
      keywords: [
        "thanh khe",
        "dien bien phu",
        "ham nghi",
        "ha huy tap",
        "le do",
        "hoa khe",
      ],
    },
    {
      district: "Sơn Trà",
      keywords: [
        "son tra",
        "pham van dong",
        "vo van kiet",
        "ngo quyen",
        "an hai",
        "man thai",
        "nai hien dong",
      ],
    },
    {
      district: "Ngũ Hành Sơn",
      keywords: [
        "ngu hanh son",
        "my an",
        "chau thi vinh te",
        "fpt complex",
        "nam ky khoi nghia",
        "khu do thi fpt",
        "non nuoc",
        "an thuong",
      ],
    },
    {
      district: "Liên Chiểu",
      keywords: [
        "lien chieu",
        "hoa khanh",
        "ton duc thang",
        "ngo si lien",
        "nguyen luong bang",
        "hoa minh",
      ],
    },
    {
      district: "Cẩm Lệ",
      keywords: ["cam le", "hoa xuan", "cach mang thang 8", "khue trung"],
    },
    {
      district: "Hòa Vang",
      keywords: ["hoa vang", "hoa tien", "hoa phong", "ba na"],
    },
  ];

  for (const item of districtKeywords) {
    if (item.keywords.some((kw) => norm.includes(kw))) {
      return {
        district: item.district,
        district_label: item.district,
        is_remote: isRemote,
      };
    }
  }

  return {
    district: "",
    district_label: isRemote ? "Remote" : "",
    is_remote: isRemote,
  };
}

function detectUniversity(text: string): {
  near_university: UniversityOption;
  detected_university_note: string;
} {
  const norm = normalizeFold(text);

  const uniMap: { uni: UniversityOption; keywords: string[] }[] = [
    { uni: "ĐH Bách Khoa", keywords: ["bach khoa", "bkdn", "dhbk"] },
    { uni: "ĐH Kinh Tế", keywords: ["kinh te", "due", "dhkt"] },
    { uni: "ĐH Duy Tân", keywords: ["duy tan", "dtu"] },
    { uni: "ĐH Sư Phạm", keywords: ["su pham", "ued", "dhsp"] },
    {
      uni: "ĐH FPT",
      keywords: ["dh fpt", "dai hoc fpt", "fpt university", "fpt city", "fpt complex"],
    },
    { uni: "ĐH Ngoại Ngữ", keywords: ["ngoai ngu", "ufls", "dhnn"] },
  ];

  for (const item of uniMap) {
    if (item.keywords.some((kw) => norm.includes(kw))) {
      return { near_university: item.uni, detected_university_note: "" };
    }
  }

  const otherUnis: { label: string; keywords: string[] }[] = [
    { label: "ĐH Đông Á", keywords: ["dong a", "uda"] },
    { label: "ĐH Kiến Trúc", keywords: ["kien truc", "dau"] },
    { label: "ĐH Công nghệ TT & TT Việt - Hàn (VKU)", keywords: ["vku", "viet han"] },
    { label: "ĐH Sư Phạm Kỹ Thuật", keywords: ["su pham ky thuat", "ute"] },
  ];

  for (const other of otherUnis) {
    if (other.keywords.some((kw) => norm.includes(kw))) {
      return {
        near_university: "Khác",
        detected_university_note: `Nhắc đến ${other.label} (đã chọn "Khác")`,
      };
    }
  }

  return { near_university: "Khác", detected_university_note: "" };
}

function detectCategory(text: string): JobCategory {
  const norm = normalizeFold(text);

  if (/\b(?:gia su|day kem|kem 1 kem 1|kem cap)\b/.test(norm)) {
    return "Gia sư";
  }
  if (/\b(?:thuc tap|intern|internship|ojt|fresher)\b/.test(norm)) {
    return "Thực tập sinh";
  }
  if (
    /\b(?:marketing|content|tiktok|fanpage|seeding|digital|seo|media|video editor|capcut|canva|ctv)\b/.test(
      norm
    )
  ) {
    return "CTV Marketing";
  }
  if (
    /\b(?:online|remote|wfh|tu xa|tai nha|nhap lieu|kiem duyet)\b/.test(norm)
  ) {
    return "Việc làm online";
  }
  if (
    /\b(?:ban hang|thu ngan|sale|sales|tu van ban|cua hang tien loi|shop|phuc vu|pha che|order|barista|boi ban)\b/.test(
      norm
    )
  ) {
    return "Bán hàng";
  }
  return "Part-time";
}

function detectShiftsAndModes(text: string): {
  shifts: ShiftType[];
  detected_work_modes: string[];
} {
  const norm = normalizeFold(text);
  const shifts: ShiftType[] = [];
  const modes: string[] = [];

  if (/\b(?:ca sang|buoi sang|7h|8h|sang)\b/.test(norm) && norm.includes("sang")) {
    shifts.push("Ca sáng");
    modes.push("Ca sáng");
  }
  if (norm.includes("ca chieu") || norm.includes("buoi chieu")) {
    shifts.push("Ca chiều");
    modes.push("Ca chiều");
  }
  if (
    norm.includes("ca toi") ||
    norm.includes("buoi toi") ||
    norm.includes("ca dem")
  ) {
    shifts.push("Ca tối");
    modes.push("Ca tối");
  }
  if (
    norm.includes("xoay ca") ||
    norm.includes("linh hoat") ||
    norm.includes("tu chon ca") ||
    norm.includes("theo lich hoc")
  ) {
    shifts.push("Xoay ca/Linh hoạt");
    modes.push("Xoay ca");
  }
  if (
    norm.includes("thoi vu") ||
    norm.includes("su kien") ||
    norm.includes("event") ||
    norm.includes("cuoi tuan") ||
    norm.includes("le tet")
  ) {
    shifts.push("Thời vụ/Sự kiện");
    modes.push("Thời vụ");
  }

  if (/\bfull[\s-]*time\b/.test(norm)) modes.push("Full-time");
  if (/\bpart[\s-]*time\b|ban thoi gian/.test(norm)) modes.push("Part-time");
  if (/\bremote\b|\bonline\b|tu xa/.test(norm)) modes.push("Remote");

  if (shifts.length === 0) {
    shifts.push("Xoay ca/Linh hoạt");
  }

  return {
    shifts: Array.from(new Set(shifts)),
    detected_work_modes: Array.from(new Set(modes)),
  };
}

function extractAddress(lines: string[], isRemote: boolean): string {
  const labelPatterns = [
    /^(?:[-•*👉✅📍\s]*)?(?:địa\s+chỉ|đ\/c|đc|address)\s*[:\-–]\s*(.+)$/i,
    /^(?:[-•*👉✅📍\s]*)?(?:làm\s+việc\s+tại|nơi\s+làm\s+việc|khu\s+vực)\s*[:\-–]\s*(.+)$/i,
    /^\s*📍\s*(.+)$/u,
  ];

  for (const pattern of labelPatterns) {
    for (const line of lines) {
      const m = line.match(pattern);
      if (m?.[1]) {
        return stripLeadingSymbols(m[1]);
      }
    }
  }

  // Kiểm tra dòng có dạng số nhà + tên đường tại Đà Nẵng
  for (const line of lines) {
    const clean = stripLeadingSymbols(line);
    if (
      /^(?:số\s+)?\d+[a-zA-Z\/]*\s+[\p{L}\s]+(?:đà nẵng|hải châu|thanh khê|sơn trà|ngũ hành sơn|liên chiểu|cẩm lệ)/iu.test(
        clean
      ) &&
      clean.length <= 120
    ) {
      return clean;
    }
  }

  return isRemote ? "Làm việc Online / Remote" : "";
}

function extractCompanyName(lines: string[]): string {
  // Ưu tiên 1: dòng có nhãn rõ ràng
  for (const line of lines) {
    const clean = stripLeadingSymbols(line);
    const labelMatch = clean.match(
      /^(?:đơn\s+vị(?:\s+tuyển\s+dụng)?|công\s+ty|doanh\s+nghiệp|tại\s+quán|quán|nhà\s+hàng|cửa\s+hàng|shop|trung\s+tâm|thương\s+hiệu)\s*[:\-–]\s*(.+)$/i
    );
    if (labelMatch?.[1]) {
      return stripLeadingSymbols(labelMatch[1]).slice(0, 100);
    }
  }

  // Ưu tiên 2: dòng ngắn (không phải câu mô tả dài) chứa từ khóa nhận diện quán/công ty
  const entityRegex =
    /\b(?:công\s+ty|tnhh|jsc|quán|nhà\s+hàng|shop|trung\s+tâm|cửa\s+hàng|tiệm|coffee|cafe|cà\s+phê|trà\s+sữa|bakery|hotel|khách\s+sạn|spa|studio|agency|store|mart)\b/i;

  for (const line of lines.slice(0, 6)) {
    const clean = stripLeadingSymbols(line);
    if (!clean || clean.length > 75) continue;
    const norm = normalizeFold(clean);
    if (
      norm.startsWith("yeu cau") ||
      norm.startsWith("mo ta") ||
      norm.startsWith("quyen loi") ||
      norm.startsWith("dia chi") ||
      norm.startsWith("d/c") ||
      norm.startsWith("muc luong") ||
      norm.startsWith("luong")
    ) {
      continue;
    }
    if (entityRegex.test(clean)) {
      const withoutPrefix = clean
        .replace(
          /^(?:tuyển\s+dụng|cần\s+tuyển|tại|làm\s+việc\s+tại|làm\s+tại)\s*[:\-–]?\s*/i,
          ""
        )
        .trim();
      if (withoutPrefix && withoutPrefix.length <= 75) {
        return withoutPrefix;
      }
    }
  }

  return "";
}

function normalizeBulletLine(line: string): string {
  const withoutLead = line.replace(
    /^[\s]*([-•*+▪–—]|👉|✅|✔|🔸|🔹|⭐|📌|💰|💵|⏰|📍)\s*/u,
    ""
  );
  if (!withoutLead.trim()) return "";
  return `- ${withoutLead.trim()}`;
}

function splitDescriptionAndRequirements(
  lines: string[],
  extractedTitle: string
): { description: string; requirements: string } {
  const descLines: string[] = [];
  const reqLines: string[] = [];
  let mode: "description" | "requirements" = "description";

  const titleFold = normalizeFold(extractedTitle);

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i].trim();
    if (!rawLine) continue;

    // Bỏ qua dòng đầu tiên nếu nó chính là tiêu đề vừa tách
    if (i === 0) {
      const firstFold = normalizeFold(stripLeadingSymbols(rawLine));
      if (titleFold && firstFold.includes(titleFold)) {
        continue;
      }
    }

    const stripped = stripLeadingSymbols(rawLine);
    const norm = normalizeFold(stripped);

    const reqHeaderMatch = stripped.match(
      /^(?:yêu\s+cầu(?:\s+ứng\s+viên|\s+công\s+việc)?|điều\s+kiện|tiêu\s+chuẩn|requirements?|ai\s+phù\s+hợp)\s*[:\-–]?\s*(.*)$/i
    );
    if (
      reqHeaderMatch &&
      /^(?:yeu cau|dieu kien|tieu chuan|requirements?|ai phu hop)\b/.test(norm)
    ) {
      mode = "requirements";
      const rest = reqHeaderMatch[1]?.trim();
      if (rest) {
        reqLines.push(normalizeBulletLine(rest));
      }
      continue;
    }

    const descHeaderMatch = stripped.match(
      /^(?:mô\s+tả(?:\s+công\s+việc)?|công\s+việc(?:\s+cụ\s+thể)?|nhiệm\s+vụ|quyền\s+lợi|chế\s+độ|phúc\s+lợi|thời\s+gian(?:\s+làm\s+việc)?|ca\s+làm(?:\s+việc)?|hình\s+thức|cách\s+ứng\s+tuyển|liên\s+hệ(?:\s+zalo|\s+ứng\s+tuyển)?|sđt|hotline|zalo|job\s+description|benefits?)\s*[:\-–]\s*(.*)$/i
    );
    if (descHeaderMatch) {
      mode = "description";
      const label = rawLine.split(/[:\-–]/)[0]?.trim();
      const rest = descHeaderMatch[1]?.trim();
      if (rest) {
        descLines.push(`- ${stripLeadingSymbols(label)}: ${rest}`);
      }
      continue;
    }

    const formatted = normalizeBulletLine(rawLine);
    if (!formatted) continue;

    if (mode === "requirements") {
      reqLines.push(formatted);
    } else {
      descLines.push(formatted);
    }
  }

  return {
    description: descLines.join("\n"),
    requirements: reqLines.join("\n"),
  };
}

export function parseFacebookJob(rawText: string): ParsedFacebookJob {
  const cleaned_text = cleanFacebookText(rawText);
  const lines = cleaned_text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const title = extractTitle(lines);
  const zalo_phone = extractZaloPhone(cleaned_text);
  const salary_text = extractSalaryText(lines, cleaned_text);
  const { district, district_label, is_remote } =
    detectDistrictAndRemote(cleaned_text);
  const { near_university, detected_university_note } =
    detectUniversity(cleaned_text);
  const category = detectCategory(cleaned_text);
  const { shifts, detected_work_modes } = detectShiftsAndModes(cleaned_text);
  const address = extractAddress(lines, is_remote);
  const company_name = extractCompanyName(lines);
  const { description, requirements } = splitDescriptionAndRequirements(
    lines,
    title
  );

  const missing_fields: string[] = [];
  if (!title) missing_fields.push("Vị trí tuyển dụng");
  if (!company_name) missing_fields.push("Tên quán/công ty");
  if (!zalo_phone) missing_fields.push("Số Zalo liên hệ");
  if (!address) missing_fields.push("Địa chỉ chi tiết");
  if (!district && !is_remote) missing_fields.push("Quận tại Đà Nẵng");
  if (!description) missing_fields.push("Mô tả công việc");

  return {
    cleaned_text,
    title,
    company_name,
    category,
    district,
    district_label,
    is_remote,
    near_university,
    detected_university_note,
    salary_text,
    shifts,
    detected_work_modes,
    address,
    zalo_phone,
    description,
    requirements,
    missing_fields,
  };
}
