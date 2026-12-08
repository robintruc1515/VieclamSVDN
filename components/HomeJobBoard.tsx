"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  MapPin,
  ChevronDown,
  CheckCircle2,
  Clock,
  GraduationCap,
  Laptop,
  BookOpen,
  Megaphone,
  ShoppingBag,
  LayoutGrid,
  ArrowRight,
  Lock,
  ChevronLeft,
  ChevronRight,
  Eye,
  RotateCcw,
  X,
  SearchX,
  SlidersHorizontal,
  Bookmark,
  Flame,
  Sparkles,
  Loader2,
} from "lucide-react";
import {
  DISTRICTS,
  UNIVERSITIES,
  SHIFTS,
  JOB_CATEGORIES,
  POPULAR_HASHTAGS,
  CATEGORY_CARDS,
  SIDEBAR_LOCATIONS,
  FEATURED_EMPLOYERS,
  CAREER_GUIDES,
  type District,
  type University,
  type ShiftType,
  type JobCategory,
  type Job,
  type CategoryItem,
  type CareerGuideArticle,
} from "@/data/mockJobs";
import JobCard from "@/components/JobCard";
import BrandLogo from "@/components/BrandLogo";
import { useStudentApp } from "@/components/StudentAppProvider";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { isDeadlineExpired } from "@/lib/format";

type JobSortOption = "newest" | "expiring";

interface HomeJobBoardProps {
  initialJobs: Job[];
  dbError?: string | null;
}

type MobileChipId =
  | "ALL"
  | "VIP"
  | "Hải Châu"
  | "Liên Chiểu"
  | "Ngũ Hành Sơn"
  | "Sơn Trà"
  | "Ca tối"
  | "Xoay ca"
  | "Thời vụ";

const MOBILE_FILTER_CHIPS: { id: MobileChipId; label: string }[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "VIP", label: "Gấp / VIP" },
  { id: "Hải Châu", label: "Hải Châu" },
  { id: "Liên Chiểu", label: "Liên Chiểu" },
  { id: "Ngũ Hành Sơn", label: "Ngũ Hành Sơn" },
  { id: "Sơn Trà", label: "Sơn Trà" },
  { id: "Ca tối", label: "Ca tối" },
  { id: "Xoay ca", label: "Xoay ca" },
  { id: "Thời vụ", label: "Thời vụ" },
];

const AI_SEARCH_PLACEHOLDERS = [
  "Thử gõ: Rảnh tối gần ĐH Kinh Tế, lương từ 25k/h...",
  "Thử gõ: Việc pha chế ca chiều ở Hải Châu...",
  "Thử gõ: Thực tập Frontend gần ĐH FPT hoặc online...",
];

function normalizeVietnamese(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

function CategoryIcon({
  name,
  color,
}: {
  name: CategoryItem["iconName"];
  color: string;
}) {
  const props = { className: "w-8 h-8", style: { color } };
  switch (name) {
    case "clock":
      return <Clock {...props} />;
    case "graduation":
      return <GraduationCap {...props} />;
    case "laptop":
      return <Laptop {...props} />;
    case "book":
      return <BookOpen {...props} />;
    case "megaphone":
      return <Megaphone {...props} />;
    case "bag":
      return <ShoppingBag {...props} />;
    case "grid":
    default:
      return <LayoutGrid {...props} />;
  }
}

export default function HomeJobBoard({
  initialJobs,
  dbError = null,
}: HomeJobBoardProps) {
  const {
    savedJobIds,
    mobileView,
    setMobileView,
    mobileUniversity,
    setMobileUniversity,
    setUniversityCounts,
  } = useStudentApp();

  // Shared & Desktop states
  const [keyword, setKeyword] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<JobCategory | "">(
    ""
  );
  const [selectedDistrict, setSelectedDistrict] = useState<District | "">("");
  const [selectedShift, setSelectedShift] = useState<ShiftType | "">("");
  const [onlyVip, setOnlyVip] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyPublicSalary, setOnlyPublicSalary] = useState(false);
  const [activeHashtag, setActiveHashtag] = useState<string>("");
  const [sortBy, setSortBy] = useState<JobSortOption>("newest");
  const [showAllDesktopJobs, setShowAllDesktopJobs] = useState(false);

  // AI Smart Search states
  const [isAiSearching, setIsAiSearching] = useState(false);
  const [aiSummary, setAiSummary] = useState("");
  const [placeholderIdx, setPlaceholderIdx] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx((prev) => (prev + 1) % AI_SEARCH_PLACEHOLDERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Mobile-specific states
  const [activeMobileChip, setActiveMobileChip] =
    useState<MobileChipId>("ALL");
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);

  // Desktop Custom Dropdown state
  const [openDropdown, setOpenDropdown] = useState<
    "category" | "district" | null
  >(null);
  const searchFormRef = useRef<HTMLFormElement | null>(null);

  // Desktop Newsletter & Career Guide state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [newsletterError, setNewsletterError] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [activeArticle, setActiveArticle] =
    useState<CareerGuideArticle | null>(null);

  const jobsSectionRef = useRef<HTMLElement | null>(null);
  const employerTrackRef = useRef<HTMLDivElement | null>(null);

  const uniqueJobs = useMemo(
    () => Array.from(new Map(initialJobs.map((j) => [j.id, j])).values()),
    [initialJobs]
  );

  useEffect(() => {
    const counts: Partial<Record<University, number>> = {};
    for (const uni of UNIVERSITIES) {
      counts[uni] = uniqueJobs.filter(
        (j) => j.near_university === uni
      ).length;
    }
    setUniversityCounts(counts);
  }, [uniqueJobs, setUniversityCounts]);

  useEffect(() => {
    if (!openDropdown) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        searchFormRef.current &&
        !searchFormRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openDropdown]);

  const hasAnyFilter =
    keyword.trim() !== "" ||
    selectedCategory !== "" ||
    selectedDistrict !== "" ||
    selectedShift !== "" ||
    onlyVip ||
    onlyVerified ||
    onlyPublicSalary ||
    activeHashtag !== "" ||
    mobileUniversity !== "" ||
    aiSummary !== "";

  const advancedFilterCount =
    (selectedDistrict ? 1 : 0) +
    (mobileUniversity ? 1 : 0) +
    (selectedShift ? 1 : 0);

  const resetAllFilters = () => {
    setKeyword("");
    setSelectedCategory("");
    setSelectedDistrict("");
    setSelectedShift("");
    setOnlyVip(false);
    setOnlyVerified(false);
    setOnlyPublicSalary(false);
    setActiveHashtag("");
    setMobileUniversity("");
    setActiveMobileChip("ALL");
    setSortBy("newest");
    setAiSummary("");
  };

  const clearAiFilter = () => {
    setKeyword("");
    setSelectedCategory("");
    setSelectedDistrict("");
    setSelectedShift("");
    setMobileUniversity("");
    setOnlyPublicSalary(false);
    setActiveHashtag("");
    setActiveMobileChip("ALL");
    setAiSummary("");
  };

  const shouldAutoUseAi = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return false;
    const words = trimmed.split(/\s+/).filter(Boolean);
    return words.length >= 3 || trimmed.length >= 18;
  };

  const handleSelectMobileChip = (chipId: MobileChipId) => {
    setMobileView("jobs");
    setActiveMobileChip(chipId);
    setSelectedCategory("");
    setActiveHashtag("");

    // Reset chip-controlled filters before applying new 1-tap chip
    setOnlyVip(false);
    setSelectedDistrict("");
    setSelectedShift("");

    switch (chipId) {
      case "ALL":
        break;
      case "VIP":
        setOnlyVip(true);
        break;
      case "Hải Châu":
      case "Liên Chiểu":
      case "Ngũ Hành Sơn":
      case "Sơn Trà":
        setSelectedDistrict(chipId);
        break;
      case "Ca tối":
        setSelectedShift("Ca tối");
        break;
      case "Xoay ca":
        setSelectedShift("Xoay ca/Linh hoạt");
        break;
      case "Thời vụ":
        setSelectedShift("Thời vụ/Sự kiện");
        break;
    }
  };

  const scrollToDesktopJobs = () => {
    jobsSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleHashtagClick = (tag: string) => {
    if (activeHashtag === tag) {
      setActiveHashtag("");
      return;
    }
    setActiveHashtag(tag);
    setSelectedCategory("");
    setShowAllDesktopJobs(true);
  };

  const handleCategoryCardClick = (catId: JobCategory | "ALL") => {
    setActiveHashtag("");
    if (catId === "ALL") {
      resetAllFilters();
      setShowAllDesktopJobs(true);
      scrollToDesktopJobs();
      return;
    }
    setSelectedCategory((prev) => (prev === catId ? "" : catId));
    setShowAllDesktopJobs(true);
    scrollToDesktopJobs();
  };

  const handleDistrictClick = (district: District) => {
    setSelectedDistrict((prev) => (prev === district ? "" : district));
    setShowAllDesktopJobs(true);
    scrollToDesktopJobs();
  };

  const handleAiSearch = async (rawQuery?: string, scrollOnDesktop = false) => {
    const queryText = (rawQuery ?? keyword).trim();
    if (!queryText) return;

    setMobileView("jobs");
    setIsAiSearching(true);
    setOpenDropdown(null);

    if (scrollOnDesktop) {
      setShowAllDesktopJobs(true);
      scrollToDesktopJobs();
    }

    const controller = new AbortController();
    const clientTimer = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText }),
        signal: controller.signal,
      });

      const data = (await response.json().catch(() => null)) as {
        keyword?: string | null;
        district?: District | null;
        near_university?: University | null;
        category?: JobCategory | null;
        shift?: ShiftType | null;
        transparent_salary?: boolean;
        summary_vietnamese?: string;
        fallback?: boolean;
      } | null;

      if (!response.ok || !data || data.fallback) {
        setAiSummary("");
        return;
      }

      setKeyword(data.keyword ?? "");
      setSelectedDistrict(data.district ?? "");
      setMobileUniversity(data.near_university ?? "");
      setSelectedCategory(data.category ?? "");
      setSelectedShift(data.shift ?? "");
      setOnlyPublicSalary(Boolean(data.transparent_salary));
      setActiveHashtag("");
      setOnlyVip(false);
      setActiveMobileChip("ALL");
      setShowAllDesktopJobs(true);
      setAiSummary(
        data.summary_vietnamese ||
          "Đã áp dụng bộ lọc thông minh theo nhu cầu của bạn."
      );
    } catch {
      setAiSummary("");
    } finally {
      clearTimeout(clientTimer);
      setIsAiSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpenDropdown(null);
    if (shouldAutoUseAi(keyword)) {
      void handleAiSearch(keyword, true);
      return;
    }
    setAiSummary("");
    setShowAllDesktopJobs(true);
    scrollToDesktopJobs();
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletterEmail.trim().toLowerCase();
    if (!email) return;

    setNewsletterError("");

    if (!isSupabaseConfigured()) {
      setNewsletterError("Chưa cấu hình kết nối Supabase.");
      return;
    }

    setIsSubscribing(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("subscribers")
        .insert({ email });

      if (error) {
        if (error.code === "23505") {
          setNewsletterError("Email này đã đăng ký nhận tin trước đó rồi!");
        } else {
          setNewsletterError(
            "Không thể đăng ký lúc này. Vui lòng thử lại sau."
          );
        }
        return;
      }

      setNewsletterEmail(email);
      setNewsletterDone(true);
    } catch {
      setNewsletterError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { ALL: uniqueJobs.length };
    for (const cat of JOB_CATEGORIES) {
      map[cat] = uniqueJobs.filter((j) => j.categories.includes(cat)).length;
    }
    return map;
  }, [uniqueJobs]);

  const districtCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of DISTRICTS) {
      map[d] = uniqueJobs.filter((j) => j.district === d).length;
    }
    return map;
  }, [uniqueJobs]);

  const scrollEmployers = (dir: "left" | "right") => {
    if (!employerTrackRef.current) return;
    employerTrackRef.current.scrollBy({
      left: dir === "left" ? -300 : 300,
      behavior: "smooth",
    });
  };

  const filteredJobs = useMemo(() => {
    const normQuery = normalizeVietnamese(keyword);

    const matched = uniqueJobs.filter((job) => {
      if (onlyVip && !job.is_vip) {
        return false;
      }
      if (onlyVerified && !job.is_verified) {
        return false;
      }
      if (onlyPublicSalary) {
        const normSalary = normalizeVietnamese(job.salary);
        if (
          normSalary.includes("thoa thuan") ||
          normSalary.includes("trao doi")
        ) {
          return false;
        }
      }
      if (selectedCategory && !job.categories.includes(selectedCategory)) {
        return false;
      }
      if (selectedDistrict && job.district !== selectedDistrict) {
        return false;
      }
      if (mobileUniversity && job.near_university !== mobileUniversity) {
        return false;
      }
      if (selectedShift && !job.shifts.includes(selectedShift)) {
        return false;
      }
      if (activeHashtag) {
        const normTag = normalizeVietnamese(activeHashtag);
        const matchesHashtag =
          job.hashtags.some((h) => normalizeVietnamese(h) === normTag) ||
          normalizeVietnamese(job.work_type) === normTag ||
          job.categories.some((c) => normalizeVietnamese(c).includes(normTag));
        if (!matchesHashtag) return false;
      }
      if (normQuery) {
        const haystack = normalizeVietnamese(
          `${job.job_code ?? ""} ${job.title} ${job.company_name} ${job.district} ${job.work_type} ${job.categories.join(" ")} ${job.near_university} ${job.address}`
        );
        if (!haystack.includes(normQuery)) return false;
      }
      return true;
    });

    return [...matched].sort((a, b) => {
      // Luôn ưu tiên tin còn hạn lên trước tin hết hạn
      const aExpired = isDeadlineExpired(a.deadline);
      const bExpired = isDeadlineExpired(b.deadline);
      if (aExpired !== bExpired) {
        return aExpired ? 1 : -1;
      }

      if (sortBy === "expiring") {
        const aDeadline = a.deadline?.slice(0, 10) || "9999-12-31";
        const bDeadline = b.deadline?.slice(0, 10) || "9999-12-31";
        if (aDeadline !== bDeadline) {
          return aDeadline.localeCompare(bDeadline);
        }
      }

      if (a.is_vip !== b.is_vip) {
        return a.is_vip ? -1 : 1;
      }

      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    });
  }, [
    uniqueJobs,
    onlyVip,
    onlyVerified,
    onlyPublicSalary,
    keyword,
    selectedCategory,
    selectedDistrict,
    mobileUniversity,
    selectedShift,
    activeHashtag,
    sortBy,
  ]);

  const savedJobsList = useMemo(
    () => uniqueJobs.filter((job) => savedJobIds.includes(job.id)),
    [uniqueJobs, savedJobIds]
  );

  const displayedDesktopJobs =
    hasAnyFilter || showAllDesktopJobs
      ? filteredJobs
      : filteredJobs.slice(0, 5);

  return (
    <div className="bg-[#F8FAFC] md:bg-[#FFFFFF]">
      {/* =====================================================================
          1. MOBILE APP-LIKE VIEW (< md): STICKY SEARCH + 1-TAP CHIPS + FEED
         ===================================================================== */}
      <div className="md:hidden">
        {/* Sticky Search & 1-Tap Horizontal Filter Chips right under 56px Header */}
        <section
          aria-label="Tìm kiếm và lọc nhanh"
          className="sticky top-14 z-30 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-[#E2E8F0]/80 px-4 pt-2.5 pb-2.5"
        >
          {/* Pill Search Row + AI Search Button + Advanced Filter Sheet Trigger */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (shouldAutoUseAi(keyword)) {
                void handleAiSearch(keyword, false);
              } else {
                setMobileView("jobs");
                setAiSummary("");
              }
            }}
            className="flex items-center gap-1.5"
          >
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={keyword}
                onChange={(e) => {
                  setMobileView("jobs");
                  setKeyword(e.target.value);
                }}
                placeholder={AI_SEARCH_PLACEHOLDERS[placeholderIdx]}
                aria-label="Tìm kiếm việc làm"
                className={`w-full h-11 min-h-[44px] pl-9 ${
                  keyword ? "pr-9" : "pr-3"
                } rounded-full bg-white border border-[#E2E8F0] text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-[#0D47A1] outline-none transition-colors`}
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword("")}
                  aria-label="Xóa từ khóa"
                  className="w-10 h-11 min-w-[40px] min-h-[44px] absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={isAiSearching || !keyword.trim()}
              onClick={() => void handleAiSearch(keyword, false)}
              className="min-h-[44px] px-3 rounded-full bg-[#EFF6FF] active:bg-blue-100 disabled:opacity-55 border border-blue-200 text-[#0D47A1] text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1 shrink-0 transition-colors"
            >
              {isAiSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-[#F58220] shrink-0" />
              )}
              <span>Tìm bằng AI</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFilterSheetOpen(true)}
              aria-label="Mở bộ lọc nâng cao"
              className={`relative w-11 h-11 min-w-[44px] min-h-[44px] rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                advancedFilterCount > 0
                  ? "bg-[#0D47A1] border-[#0D47A1] text-white"
                  : "bg-white border-[#E2E8F0] text-slate-700 active:bg-slate-100"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              {advancedFilterCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#F58220] text-white text-[10px] font-bold flex items-center justify-center">
                  {advancedFilterCount}
                </span>
              )}
            </button>
          </form>

          {/* Horizontal Scrollable 1-Tap Filter Chips + Verified / Public Salary Toggles */}
          <div className="mt-2 -mx-4 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <button
              type="button"
              aria-pressed={onlyVerified}
              onClick={() => {
                setMobileView("jobs");
                setOnlyVerified((prev) => !prev);
              }}
              className={`min-h-[44px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 border shrink-0 transition-colors ${
                onlyVerified
                  ? "bg-[#16A34A] text-white border-[#16A34A]"
                  : "bg-white text-slate-700 border-[#E2E8F0] active:bg-green-50"
              }`}
            >
              <span aria-hidden="true">✅</span>
              <span>Đã xác thực</span>
            </button>

            <button
              type="button"
              aria-pressed={onlyPublicSalary}
              onClick={() => {
                setMobileView("jobs");
                setOnlyPublicSalary((prev) => !prev);
              }}
              className={`min-h-[44px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 border shrink-0 transition-colors ${
                onlyPublicSalary
                  ? "bg-[#F58220] text-white border-[#F58220]"
                  : "bg-white text-slate-700 border-[#E2E8F0] active:bg-orange-50"
              }`}
            >
              <span aria-hidden="true">💰</span>
              <span>Công khai lương</span>
            </button>

            {MOBILE_FILTER_CHIPS.map((chip) => {
              const isSelected =
                mobileView === "jobs" && activeMobileChip === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleSelectMobileChip(chip.id)}
                  className={`min-h-[44px] px-4 rounded-full text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1 border shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                      : "bg-white text-slate-700 border-[#E2E8F0] active:bg-slate-100"
                  }`}
                >
                  {chip.id === "VIP" && (
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        isSelected
                          ? "text-[#F58220] fill-[#F58220]"
                          : "text-[#F58220]"
                      }`}
                    />
                  )}
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Mobile Main Feed Content */}
        <section className="px-4 pt-3.5 pb-4">
          {mobileView === "saved" ? (
            /* SAVED JOBS TAB VIEW */
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h1 className="text-base font-extrabold text-slate-900">
                  Việc làm đã lưu ({savedJobsList.length})
                </h1>
                <button
                  type="button"
                  onClick={() => setMobileView("jobs")}
                  className="min-h-[44px] px-3 text-xs font-bold text-[#0D47A1] inline-flex items-center"
                >
                  Xem tất cả tin →
                </button>
              </div>

              {savedJobsList.length > 0 ? (
                <div className="space-y-3">
                  {savedJobsList.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center mt-2">
                  <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#0D47A1] flex items-center justify-center mx-auto mb-3">
                    <Bookmark className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    Chưa có việc làm nào được lưu
                  </p>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Chạm vào biểu tượng Lưu ở góc phải mỗi tin để lưu lại và xem nhanh khi cần.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMobileView("jobs")}
                    className="mt-4 min-h-[44px] px-5 rounded-full bg-[#0D47A1] text-white text-xs font-bold"
                  >
                    Khám phá việc làm ngay
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* DEFAULT MOBILE JOB FEED */
            <div>
              {/* Active University / Filter Summary & Sort Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <p className="text-xs font-semibold text-slate-500">
                  {hasAnyFilter ? (
                    <>
                      Tìm thấy{" "}
                      <span className="font-extrabold text-[#0D47A1]">
                        {filteredJobs.length}
                      </span>{" "}
                      việc làm phù hợp
                    </>
                  ) : (
                    <>
                      <span className="font-extrabold text-slate-800">
                        {filteredJobs.length}
                      </span>{" "}
                      việc làm mới cho sinh viên Đà Nẵng
                    </>
                  )}
                </p>

                <div className="flex items-center gap-1.5">
                  {hasAnyFilter && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="min-h-[36px] px-2 inline-flex items-center gap-1 text-xs font-bold text-[#F58220]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Xóa lọc</span>
                    </button>
                  )}

                  <div
                    role="group"
                    aria-label="Sắp xếp tin tuyển dụng"
                    className="inline-flex items-center bg-white border border-[#E2E8F0] rounded-full p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setSortBy("newest")}
                      className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-bold transition-colors ${
                        sortBy === "newest"
                          ? "bg-[#0D47A1] text-white"
                          : "text-slate-600"
                      }`}
                    >
                      Mới nhất
                    </button>
                    <button
                      type="button"
                      onClick={() => setSortBy("expiring")}
                      className={`min-h-[32px] px-2.5 rounded-full text-[11px] font-bold transition-colors ${
                        sortBy === "expiring"
                          ? "bg-[#F58220] text-white"
                          : "text-slate-600"
                      }`}
                    >
                      Sắp hết hạn
                    </button>
                  </div>
                </div>
              </div>

              {isAiSearching && (
                <div className="mb-3 flex items-center gap-2 rounded-2xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5 text-xs font-semibold text-[#0D47A1]">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>AI đang phân tích nhu cầu của bạn...</span>
                </div>
              )}

              {!isAiSearching && aiSummary && (
                <div className="mb-3 flex items-start justify-between gap-2 rounded-2xl bg-[#EFF6FF] border border-blue-200 px-3.5 py-2.5">
                  <div className="flex items-start gap-2 min-w-0">
                    <Sparkles className="w-4 h-4 text-[#0D47A1] shrink-0 mt-0.5" />
                    <p className="text-xs font-semibold text-[#0D47A1] leading-snug">
                      {aiSummary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={clearAiFilter}
                    className="min-h-[32px] px-2.5 py-1 rounded-xl bg-white border border-blue-200 text-[11px] font-bold text-[#0D47A1] inline-flex items-center gap-1 shrink-0"
                  >
                    <X className="w-3 h-3" />
                    <span>Xóa lọc AI</span>
                  </button>
                </div>
              )}

              {mobileUniversity && (
                <div className="mb-3 flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl bg-[#EFF6FF] border border-blue-200/80">
                  <span className="text-xs font-bold text-[#0D47A1] inline-flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4" />
                    Khu vực: Gần {mobileUniversity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileUniversity("")}
                    aria-label="Bỏ lọc trường"
                    className="w-11 h-11 -mr-2 -my-2 flex items-center justify-center text-[#0D47A1]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {filteredJobs.length > 0 ? (
                <div className="space-y-3">
                  {filteredJobs.map((job) => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-8 text-center mt-2">
                  <SearchX className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
                  <p className="text-sm font-bold text-slate-900">
                    {dbError
                      ? "Chưa tải được danh sách việc làm từ Supabase"
                      : "Chưa có việc làm khớp bộ lọc này"}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {dbError
                      ? dbError
                      : "Thử chọn quận khác hoặc đặt lại bộ lọc để xem toàn bộ tin mới nhé."}
                  </p>
                  {!dbError && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="mt-4 min-h-[44px] px-5 rounded-full bg-[#0D47A1] text-white text-xs font-bold"
                    >
                      Xem tất cả việc làm
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {/* Mobile Advanced Filter Bottom Sheet */}
        {isFilterSheetOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setIsFilterSheetOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="adv-filter-title"
          >
            <div
              className="w-full bg-white rounded-t-3xl border-t border-[#E2E8F0] px-4 pt-3 pb-6 pb-safe max-h-[88vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1.5 rounded-full bg-slate-200 mx-auto mb-3" />

              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h2
                  id="adv-filter-title"
                  className="text-base font-extrabold text-slate-900"
                >
                  Bộ lọc nâng cao
                </h2>
                <button
                  type="button"
                  onClick={() => setIsFilterSheetOpen(false)}
                  aria-label="Đóng bộ lọc"
                  className="w-11 h-11 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 space-y-5">
                {/* 1. Quận tại Đà Nẵng */}
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Quận tại Đà Nẵng
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDistrict("");
                        setActiveMobileChip("ALL");
                      }}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                        selectedDistrict === ""
                          ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                          : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                      }`}
                    >
                      Tất cả quận
                    </button>
                    {DISTRICTS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setSelectedDistrict(d);
                          setActiveMobileChip("ALL");
                        }}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                          selectedDistrict === d
                            ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                            : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Trường Đại học */}
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Khu vực gần trường ĐH
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setMobileUniversity("")}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                        mobileUniversity === ""
                          ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                          : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                      }`}
                    >
                      Tất cả trường
                    </button>
                    {UNIVERSITIES.map((uni) => (
                      <button
                        key={uni}
                        type="button"
                        onClick={() => setMobileUniversity(uni)}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                          mobileUniversity === uni
                            ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                            : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                        }`}
                      >
                        {uni}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Ca làm */}
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Ca làm việc
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedShift("");
                        setActiveMobileChip("ALL");
                      }}
                      className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                        selectedShift === ""
                          ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                          : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                      }`}
                    >
                      Tất cả ca
                    </button>
                    {SHIFTS.map((shift) => (
                      <button
                        key={shift}
                        type="button"
                        onClick={() => {
                          setSelectedShift(shift);
                          setActiveMobileChip("ALL");
                        }}
                        className={`min-h-[44px] px-3.5 rounded-xl text-xs font-bold border ${
                          selectedShift === shift
                            ? "bg-[#0D47A1] text-white border-[#0D47A1]"
                            : "bg-[#F8FAFC] text-slate-700 border-[#E2E8F0]"
                        }`}
                      >
                        {shift}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="col-span-1 min-h-[48px] rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm"
                >
                  Đặt lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileView("jobs");
                    setIsFilterSheetOpen(false);
                  }}
                  className="col-span-2 min-h-[48px] rounded-2xl bg-[#0D47A1] text-white font-bold text-sm"
                >
                  Xem {filteredJobs.length} việc làm
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          2. DESKTOP FULL PORTAL VIEW (>= md): HERO + CATEGORIES + 2-COL + MORE
         ===================================================================== */}
      <div className="hidden md:block">
        {/* HERO BANNER */}
        <section className="relative z-20">
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            aria-hidden="true"
          >
            <div
              className="absolute inset-0 bg-cover bg-[center_42%]"
              style={{ backgroundImage: "url('/images/cau-rong-hero.jpg')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#083378]/95 via-[#0D47A1]/80 to-[#1565C0]/10" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-6 pt-12 pb-11">
            <div className="max-w-2xl text-white">
              <h1 className="text-4xl lg:text-[40px] font-black uppercase tracking-tight leading-[1.2]">
                VIỆC LÀM PHÙ HỢP
                <span className="block mt-1">
                  DÀNH CHO{" "}
                  <span className="text-[#F58220]">SINH VIÊN ĐÀ NẴNG</span>
                </span>
              </h1>

              <ul className="mt-5 space-y-2 text-[15px] text-blue-50 font-medium">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 shrink-0" />
                  <span>
                    Hàng ngàn việc làm bán thời gian, thực tập, fulltime
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 shrink-0" />
                  <span>Kết nối nhanh chóng với nhà tuyển dụng uy tín</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 shrink-0" />
                  <span>Cơ hội phát triển kỹ năng và sự nghiệp</span>
                </li>
              </ul>
            </div>

            {/* Floating White Search Box */}
            <div className="mt-9 bg-white rounded-2xl p-5 shadow-heroSearch border border-white/80">
              <form
                ref={searchFormRef}
                onSubmit={handleSearchSubmit}
                className="grid grid-cols-2 lg:grid-cols-[1.55fr_0.9fr_0.9fr_auto_auto] gap-2.5"
              >
                <div className="relative col-span-2 lg:col-span-1">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder={AI_SEARCH_PLACEHOLDERS[placeholderIdx]}
                    aria-label="Tìm kiếm việc làm, vị trí hoặc mô tả nhu cầu bằng tiếng Việt"
                    className="w-full h-12 pl-4 pr-11 rounded-xl border border-[#E2E8F0] bg-white text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1565C0] focus:ring-2 focus:ring-blue-500/15 outline-none transition-all"
                  />
                  {keyword ? (
                    <button
                      type="button"
                      onClick={() => setKeyword("")}
                      aria-label="Xóa từ khóa"
                      className="w-11 h-11 absolute right-0.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>

                {/* Custom Category Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === "category" ? null : "category"
                      )
                    }
                    aria-haspopup="listbox"
                    aria-expanded={openDropdown === "category"}
                    className="w-full h-12 px-4 rounded-xl border border-[#E2E8F0] hover:border-slate-300 bg-white text-sm flex items-center justify-between gap-2 focus:border-[#1565C0] focus:ring-2 focus:ring-blue-500/15 outline-none cursor-pointer transition-all"
                  >
                    <span
                      className={`truncate ${
                        selectedCategory
                          ? "text-slate-800 font-semibold"
                          : "text-slate-500"
                      }`}
                    >
                      {selectedCategory || "Chọn danh mục"}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        openDropdown === "category" ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {openDropdown === "category" && (
                    <div
                      role="listbox"
                      className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-1.5 max-h-64 overflow-y-auto"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory("");
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-4 py-2.5 min-h-[44px] text-sm transition-colors ${
                          selectedCategory === ""
                            ? "bg-[#EFF6FF] text-[#0D47A1] font-bold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        Tất cả danh mục
                      </button>
                      {JOB_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat);
                            setActiveHashtag("");
                            setOpenDropdown(null);
                          }}
                          className={`w-full text-left px-4 py-2.5 min-h-[44px] text-sm transition-colors ${
                            selectedCategory === cat
                              ? "bg-[#EFF6FF] text-[#0D47A1] font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Custom District Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDropdown((prev) =>
                        prev === "district" ? null : "district"
                      )
                    }
                    aria-haspopup="listbox"
                    aria-expanded={openDropdown === "district"}
                    className="w-full h-12 px-4 rounded-xl border border-[#E2E8F0] hover:border-slate-300 bg-white text-sm flex items-center justify-between gap-2 focus:border-[#1565C0] focus:ring-2 focus:ring-blue-500/15 outline-none cursor-pointer transition-all"
                  >
                    <span
                      className={`truncate ${
                        selectedDistrict
                          ? "text-slate-800 font-semibold"
                          : "text-slate-500"
                      }`}
                    >
                      {selectedDistrict
                        ? `Quận ${selectedDistrict}`
                        : "Chọn địa điểm"}
                    </span>
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>

                  {openDropdown === "district" && (
                    <div
                      role="listbox"
                      className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 bg-white rounded-xl border border-[#E2E8F0] shadow-xl py-1.5 max-h-64 overflow-y-auto"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedDistrict("");
                          setOpenDropdown(null);
                        }}
                        className={`w-full text-left px-4 py-2.5 min-h-[44px] text-sm transition-colors ${
                          selectedDistrict === ""
                            ? "bg-[#EFF6FF] text-[#0D47A1] font-bold"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        Tất cả quận Đà Nẵng
                      </button>
                      {DISTRICTS.map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => {
                            setSelectedDistrict(d);
                            setOpenDropdown(null);
                          }}
                          className={`w-full text-left px-4 py-2.5 min-h-[44px] text-sm transition-colors ${
                            selectedDistrict === d
                              ? "bg-[#EFF6FF] text-[#0D47A1] font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          Quận {d}, Đà Nẵng
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* AI Smart Search Button */}
                <button
                  type="button"
                  disabled={isAiSearching || !keyword.trim()}
                  onClick={() => void handleAiSearch(keyword, true)}
                  className="h-12 px-4 rounded-xl border border-blue-200 bg-[#EFF6FF] hover:bg-blue-100 disabled:opacity-55 active:scale-[0.99] text-[#0D47A1] font-bold text-sm inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                >
                  {isAiSearching ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[#F58220] shrink-0" />
                  )}
                  <span>Tìm bằng AI</span>
                </button>

                {/* Search Button */}
                <button
                  type="submit"
                  onClick={() => setOpenDropdown(null)}
                  className="h-12 px-6 rounded-xl bg-[#0D47A1] hover:bg-[#0A3A82] active:scale-[0.99] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4" />
                  <span>Tìm kiếm</span>
                </button>
              </form>

              {/* Popular Keywords & 1-Tap Quality Toggles Row */}
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] font-bold text-slate-700 shrink-0">
                    Từ khóa phổ biến:
                  </span>
                  {POPULAR_HASHTAGS.map((item) => {
                    const isActive = activeHashtag === item.tag;
                    return (
                      <button
                        key={item.tag}
                        type="button"
                        onClick={() => handleHashtagClick(item.tag)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#0D47A1] text-white"
                            : "bg-[#EFF6FF] hover:bg-blue-100 text-[#1565C0]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={onlyVerified}
                    onClick={() => setOnlyVerified((prev) => !prev)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                      onlyVerified
                        ? "bg-[#16A34A] text-white border-[#16A34A] shadow-sm"
                        : "bg-green-50/60 hover:bg-green-50 text-[#15803D] border-green-200"
                    }`}
                  >
                    <span aria-hidden="true">✅</span>
                    <span>Đã xác thực</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={onlyPublicSalary}
                    onClick={() => setOnlyPublicSalary((prev) => !prev)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition-colors cursor-pointer whitespace-nowrap ${
                      onlyPublicSalary
                        ? "bg-[#F58220] text-white border-[#F58220] shadow-sm"
                        : "bg-orange-50/70 hover:bg-orange-50 text-[#C2410C] border-orange-200"
                    }`}
                  >
                    <span aria-hidden="true">💰</span>
                    <span>Công khai lương</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 1: DANH MỤC VIỆC LÀM */}
        <section className="max-w-6xl mx-auto px-6 pt-11 pb-4">
          <div className="flex items-center justify-center gap-4 mb-6">
            <span className="w-14 h-[2px] bg-[#1565C0] rounded-full" />
            <h2 className="text-xl font-extrabold text-slate-800 uppercase tracking-wide text-center">
              DANH MỤC VIỆC LÀM
            </h2>
            <span className="w-14 h-[2px] bg-[#1565C0] rounded-full" />
          </div>

          <div className="grid grid-cols-4 lg:grid-cols-7 gap-3">
            {CATEGORY_CARDS.map((cat) => {
              const isSelected =
                cat.id !== "ALL" && selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryCardClick(cat.id)}
                  className={`group rounded-xl bg-white border p-4 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#0D47A1] ring-2 ring-[#0D47A1]/20 shadow-md"
                      : "border-[#E2E8F0] shadow-card hover:shadow-md hover:border-[#1565C0]/50"
                  }`}
                >
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-2.5 transition-transform group-hover:scale-105"
                    style={{ backgroundColor: cat.bgTint }}
                  >
                    <CategoryIcon name={cat.iconName} color={cat.colorHex} />
                  </div>
                  <span className="text-[13.5px] font-bold text-slate-800 group-hover:text-[#0D47A1] transition-colors">
                    {cat.label}
                  </span>
                  <span className="text-xs text-slate-400 font-medium mt-0.5">
                    {categoryCounts[cat.id] ?? 0} việc làm
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: 2-COLUMN LATEST JOBS & SIDEBAR */}
        <section
          id="viec-lam-moi"
          ref={jobsSectionRef}
          className="max-w-6xl mx-auto px-6 pt-9 scroll-mt-20"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
                {mobileView === "saved"
                  ? `VIỆC LÀM ĐÃ LƯU (${savedJobsList.length})`
                  : "VIỆC LÀM MỚI NHẤT"}
              </h2>
              {mobileView === "saved" ? (
                <button
                  type="button"
                  onClick={() => setMobileView("jobs")}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D47A1] bg-[#EFF6FF] hover:bg-blue-100 px-3 py-1 rounded-full border border-blue-200 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xem tất cả việc làm</span>
                </button>
              ) : (
                hasAnyFilter && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold bg-[#EFF6FF] text-[#0D47A1] px-2.5 py-1 rounded-full border border-blue-200">
                      {filteredJobs.length} kết quả phù hợp
                    </span>
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#F58220] hover:text-[#EA580C] px-2 py-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Xóa lọc
                    </button>
                  </div>
                )
              )}
            </div>

            {mobileView !== "saved" && (
              <div className="flex items-center gap-3">
                <div
                  role="group"
                  aria-label="Sắp xếp việc làm"
                  className="inline-flex items-center bg-[#F8FAFC] border border-[#E2E8F0] rounded-full p-1"
                >
                  <button
                    type="button"
                    onClick={() => setSortBy("newest")}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      sortBy === "newest"
                        ? "bg-[#0D47A1] text-white"
                        : "text-slate-600 hover:text-[#0D47A1]"
                    }`}
                  >
                    Mới nhất
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy("expiring")}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      sortBy === "expiring"
                        ? "bg-[#F58220] text-white"
                        : "text-slate-600 hover:text-[#EA580C]"
                    }`}
                  >
                    Sắp hết hạn
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (hasAnyFilter) {
                      resetAllFilters();
                    }
                    setShowAllDesktopJobs((prev) => !prev || hasAnyFilter);
                  }}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#1565C0] hover:text-[#0D47A1] transition-colors cursor-pointer"
                >
                  <span>
                    {showAllDesktopJobs && !hasAnyFilter
                      ? "Thu gọn"
                      : "Xem tất cả"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: Job Cards */}
            <div className="lg:col-span-8 bg-[#F8FAFC] border border-[#E2E8F0]/80 rounded-2xl p-4">
              {mobileView === "saved" ? (
                savedJobsList.length > 0 ? (
                  <div className="space-y-3">
                    {savedJobsList.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                ) : (
                  <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
                    <Bookmark className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <h3 className="text-base font-bold text-slate-900">
                      Bạn chưa lưu tin tuyển dụng nào
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">
                      Hãy bấm biểu tượng Lưu trên các thẻ việc làm để xem lại sau nhé.
                    </p>
                    <button
                      type="button"
                      onClick={() => setMobileView("jobs")}
                      className="mt-4 inline-flex items-center gap-1.5 bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-semibold text-sm px-4 py-2.5 rounded-lg min-h-[44px] cursor-pointer"
                    >
                      Khám phá việc làm
                    </button>
                  </div>
                )
              ) : (
                <>
                  {isAiSearching && (
                    <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-[#EFF6FF] border border-blue-200 px-4 py-3 text-sm font-semibold text-[#0D47A1]">
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>AI đang phân tích nhu cầu của bạn...</span>
                    </div>
                  )}

                  {!isAiSearching && aiSummary && (
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#EFF6FF] border border-blue-200 px-4 py-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <Sparkles className="w-4 h-4 text-[#0D47A1] shrink-0" />
                        <p className="text-sm font-semibold text-[#0D47A1]">
                          {aiSummary}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={clearAiFilter}
                        className="min-h-[34px] px-3 py-1 rounded-lg bg-white hover:bg-blue-100 border border-blue-200 text-xs font-bold text-[#0D47A1] inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Xóa lọc AI</span>
                      </button>
                    </div>
                  )}

                  {displayedDesktopJobs.length > 0 ? (
                    <div className="space-y-3">
                      {displayedDesktopJobs.map((job) => (
                        <JobCard key={job.id} job={job} />
                      ))}

                      {!hasAnyFilter &&
                        !showAllDesktopJobs &&
                        filteredJobs.length > 5 && (
                          <div className="pt-1 text-center">
                            <button
                              type="button"
                              onClick={() => setShowAllDesktopJobs(true)}
                              className="inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#0D47A1] bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] px-5 py-2.5 rounded-xl min-h-[44px] transition-colors cursor-pointer"
                            >
                              <span>
                                Xem thêm {filteredJobs.length - 5} việc làm mới tại Đà Nẵng
                              </span>
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-[#E2E8F0] p-10 text-center">
                      <SearchX className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                      <h3 className="text-base font-bold text-slate-900">
                        {dbError
                          ? "Chưa kết nối được cơ sở dữ liệu việc làm"
                          : "Không tìm thấy việc làm khớp với điều kiện lọc"}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {dbError
                          ? dbError
                          : "Hãy thử chọn lại danh mục hoặc địa điểm khác tại Đà Nẵng nhé."}
                      </p>
                      {!dbError && (
                        <button
                          type="button"
                          onClick={resetAllFilters}
                          className="mt-4 inline-flex items-center gap-1.5 bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-semibold text-sm px-4 py-2.5 rounded-lg min-h-[44px]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Xem tất cả việc làm
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
            <aside className="lg:col-span-4 space-y-5">
              <div
                id="nhan-viec-moi"
                className="rounded-2xl bg-gradient-to-b from-[#0D47A1] to-[#1565C0] text-white p-6 shadow-md"
              >
                <h3 className="text-lg font-extrabold">
                  Đăng ký nhận việc làm mới
                </h3>
                <p className="text-[13px] text-blue-100 mt-1.5 leading-relaxed">
                  Nhận ngay những công việc phù hợp với sở thích và kỹ năng của bạn.
                </p>

                {newsletterDone ? (
                  <div className="mt-4 p-3.5 rounded-xl bg-white/15 border border-white/25 text-sm">
                    <p className="font-bold text-white">Đăng ký thành công!</p>
                    <p className="text-blue-100 mt-0.5">
                      Chúng tôi sẽ gửi bản tin việc làm sinh viên Đà Nẵng mới nhất tới{" "}
                      <span className="underline">{newsletterEmail}</span>.
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleNewsletterSubmit}
                    className="mt-4 space-y-2.5"
                  >
                    <input
                      type="email"
                      required
                      value={newsletterEmail}
                      onChange={(e) => {
                        setNewsletterEmail(e.target.value);
                        if (newsletterError) setNewsletterError("");
                      }}
                      placeholder="Nhập email của bạn..."
                      aria-label="Nhập email nhận việc làm mới"
                      className="w-full h-11 px-3.5 rounded-lg bg-white text-slate-800 placeholder:text-slate-400 text-sm outline-none focus:ring-2 focus:ring-orange-400"
                    />
                    {newsletterError && (
                      <p className="text-xs font-medium text-amber-200 bg-white/10 px-3 py-1.5 rounded-lg">
                        {newsletterError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubscribing}
                      className="w-full h-11 rounded-lg bg-[#F58220] hover:bg-[#EA580C] disabled:opacity-70 active:scale-[0.99] text-white font-bold text-sm shadow-sm transition-all cursor-pointer"
                    >
                      {isSubscribing ? "Đang đăng ký..." : "Đăng ký ngay"}
                    </button>
                  </form>
                )}

                <p className="mt-3.5 flex items-center justify-center gap-1.5 text-[11px] text-blue-100/90">
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Chúng tôi cam kết bảo mật thông tin</span>
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-card">
                <h3 className="text-base font-extrabold text-slate-900 mb-3.5">
                  Việc làm theo địa điểm
                </h3>

                <ul className="space-y-1.5">
                  {SIDEBAR_LOCATIONS.map((loc) => {
                    const isActive = selectedDistrict === loc.district;
                    return (
                      <li key={loc.district}>
                        <button
                          type="button"
                          onClick={() => handleDistrictClick(loc.district)}
                          className={`w-full min-h-[44px] flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                            isActive
                              ? "bg-[#EFF6FF] text-[#0D47A1] font-bold"
                              : "hover:bg-slate-50 text-slate-700 font-semibold"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-[#1565C0] shrink-0" />
                            <span>{loc.district}</span>
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              isActive ? "text-[#0D47A1]" : "text-slate-400"
                            }`}
                          >
                            {districtCounts[loc.district] ?? 0} việc làm
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedDistrict("");
                    setShowAllDesktopJobs(true);
                    scrollToDesktopJobs();
                  }}
                  className="mt-3 pt-3 border-t border-slate-100 w-full min-h-[44px] inline-flex items-center gap-1 text-[13px] font-bold text-[#1565C0] hover:text-[#0D47A1] transition-colors cursor-pointer"
                >
                  <span>Xem tất cả địa điểm</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </aside>
          </div>
        </section>

        {/* SECTION 3: DOANH NGHIỆP NỔI BẬT */}
        <section
          id="doanh-nghiep"
          className="max-w-6xl mx-auto px-6 pt-12 scroll-mt-20"
        >
          <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight mb-4">
            DOANH NGHIỆP NỔI BẬT
          </h2>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollEmployers("left")}
              aria-label="Trượt danh sách doanh nghiệp sang trái"
              className="w-11 h-11 rounded-full bg-white border border-[#E2E8F0] shadow-sm hover:border-[#1565C0] text-slate-600 hover:text-[#0D47A1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={employerTrackRef}
              className="flex-1 flex items-center gap-3 overflow-x-auto no-scrollbar py-1"
            >
              {FEATURED_EMPLOYERS.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onClick={() => {
                    setKeyword(emp.name.split(" ")[0]);
                    setShowAllDesktopJobs(true);
                    scrollToDesktopJobs();
                  }}
                  title={`Xem việc làm tại ${emp.name}`}
                  className="h-[74px] min-w-[138px] flex-1 bg-white rounded-xl border border-[#E2E8F0] shadow-card hover:shadow-md hover:border-[#1565C0]/50 transition-all shrink-0 cursor-pointer"
                >
                  <BrandLogo brand={emp.brand_key} variant="wide" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollEmployers("right")}
              aria-label="Trượt danh sách doanh nghiệp sang phải"
              className="w-11 h-11 rounded-full bg-white border border-[#E2E8F0] shadow-sm hover:border-[#1565C0] text-slate-600 hover:text-[#0D47A1] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* SECTION 4: CẨM NANG NGHỀ NGHIỆP */}
        <section
          id="cam-nang"
          className="max-w-6xl mx-auto px-6 pt-12 pb-4 scroll-mt-20"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-xl font-extrabold text-slate-900 uppercase tracking-tight">
              CẨM NANG NGHỀ NGHIỆP
            </h2>
            <button
              type="button"
              onClick={() => setActiveArticle(CAREER_GUIDES[0])}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#1565C0] hover:text-[#0D47A1] transition-colors cursor-pointer"
            >
              <span>Xem tất cả</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {CAREER_GUIDES.map((article) => (
              <article
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className="group bg-white rounded-xl border border-[#E2E8F0] overflow-hidden shadow-card hover:shadow-md hover:border-[#1565C0]/45 transition-all cursor-pointer flex flex-col"
              >
                <div className="h-36 overflow-hidden bg-slate-100">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <div>
                    <span className="inline-block bg-[#EFF6FF] text-[#1565C0] text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md">
                      {article.category}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-[#0D47A1] transition-colors line-clamp-2 leading-snug">
                    {article.title}
                  </h3>

                  <div className="mt-auto pt-3 flex items-center gap-3 text-[11px] text-slate-400 font-medium">
                    <span>{article.date}</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {article.views}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Career Guide Reader Modal */}
      {activeArticle && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setActiveArticle(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 bg-slate-100">
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Đóng bài viết"
                className="absolute top-3 right-3 w-11 h-11 rounded-full bg-slate-900/65 text-white flex items-center justify-center hover:bg-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <span className="inline-block bg-[#EFF6FF] text-[#1565C0] text-xs font-extrabold uppercase px-2.5 py-1 rounded-md">
                {activeArticle.category}
              </span>
              <h3 className="mt-2.5 text-xl font-extrabold text-slate-900 leading-snug">
                {activeArticle.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Ngày đăng: {activeArticle.date} • {activeArticle.views} lượt xem
              </p>
              <p className="mt-3.5 text-sm text-slate-600 leading-relaxed">
                {activeArticle.summary}
              </p>
              <ul className="mt-4 space-y-2.5">
                {activeArticle.tips.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1565C0] shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="mt-6 w-full min-h-[48px] bg-[#0D47A1] hover:bg-[#0A3A82] text-white font-bold text-sm py-3 rounded-xl"
              >
                Đóng bài viết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
