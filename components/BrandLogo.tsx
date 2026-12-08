interface BrandLogoProps {
  brand?: string | null;
  companyName?: string;
  variant?: "square" | "wide";
  size?: "sm" | "md";
}

function getCompanyInitials(companyName?: string): string {
  if (!companyName) return "SV";
  const words = companyName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ""}${words[1][0] ?? ""}`.toUpperCase();
}

export default function BrandLogo({
  brand,
  companyName,
  variant = "square",
  size = "md",
}: BrandLogoProps) {
  const isSquare = variant === "square";
  const baseSquare =
    size === "sm"
      ? "w-11 h-11 rounded-xl shrink-0 flex flex-col items-center justify-center select-none overflow-hidden"
      : "w-14 h-14 sm:w-16 sm:h-16 rounded-xl shrink-0 flex flex-col items-center justify-center select-none overflow-hidden";
  const baseWide =
    "w-full h-full flex items-center justify-center select-none px-2";

  if (
    brand &&
    (brand.startsWith("http://") ||
      brand.startsWith("https://") ||
      brand.startsWith("/"))
  ) {
    return (
      <div
        className={`${
          isSquare ? baseSquare : baseWide
        } bg-white border border-slate-200`}
      >
        <img
          src={brand}
          alt={companyName || "Logo doanh nghiệp"}
          className="w-full h-full object-contain p-1"
        />
      </div>
    );
  }

  switch (brand) {
    case "tiki":
      return isSquare ? (
        <div className={`${baseSquare} bg-[#0B74E5] text-white shadow-sm`}>
          <span className="font-black tracking-tight text-lg sm:text-xl leading-none">
            TIKI
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <span className="font-black tracking-tight text-2xl text-[#0B74E5]">
            TIKI
          </span>
        </div>
      );

    case "circlek":
      return isSquare ? (
        <div className={`${baseSquare} bg-[#DA291C] text-white px-1 shadow-sm`}>
          <div className="flex items-center gap-0.5 font-black text-[10px] sm:text-[11px] tracking-tight leading-none">
            <span>CIRCLE</span>
            <span className="w-4 h-4 rounded-full bg-white text-[#DA291C] inline-flex items-center justify-center text-[10px] font-black">
              K
            </span>
          </div>
        </div>
      ) : (
        <div className={baseWide}>
          <div className="flex items-center gap-1 font-black text-base tracking-tight text-[#DA291C]">
            <span>CIRCLE</span>
            <span className="w-6 h-6 rounded-full bg-[#DA291C] text-white inline-flex items-center justify-center text-sm font-black">
              K
            </span>
          </div>
        </div>
      );

    case "acb":
      return isSquare ? (
        <div
          className={`${baseSquare} bg-white border border-slate-200 text-[#0D47A1]`}
        >
          <span className="font-black tracking-tight text-lg sm:text-xl leading-none">
            ACB
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <span className="font-black tracking-tight text-2xl text-[#0D47A1]">
            ACB
          </span>
        </div>
      );

    case "tgdd":
      return isSquare ? (
        <div
          className={`${baseSquare} bg-[#FFD400] text-slate-900 px-1 shadow-sm`}
        >
          <div className="w-5 h-5 rounded-full bg-slate-900 text-[#FFD400] flex items-center justify-center text-[10px] font-black mb-0.5">
            ⚡
          </div>
          <span className="font-extrabold text-[8px] sm:text-[9px] tracking-tight leading-none">
            thegioididong
          </span>
        </div>
      ) : (
        <div className={`${baseWide} flex-col`}>
          <div className="w-7 h-7 rounded-full bg-[#FFD400] text-slate-900 flex items-center justify-center text-xs font-black mb-0.5 border border-amber-400">
            ⚡
          </div>
          <span className="font-extrabold text-[11px] text-slate-800 tracking-tight leading-none">
            thegioididong
          </span>
        </div>
      );

    case "aztech":
      return isSquare ? (
        <div
          className={`${baseSquare} bg-white border border-slate-200 text-[#0284C7] px-1`}
        >
          <span className="font-black text-xs sm:text-[13px] tracking-tight leading-none">
            AZTECH
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <span className="font-black text-lg text-[#0284C7] tracking-tight">
            AZTECH
          </span>
        </div>
      );

    case "fpt":
      return isSquare ? (
        <div className={`${baseSquare} bg-white border border-slate-200 px-1`}>
          <div className="flex items-center gap-0.5 font-black text-sm leading-none">
            <span className="text-[#F58220]">F</span>
            <span className="text-[#0D47A1]">P</span>
            <span className="text-[#16A34A]">T</span>
          </div>
          <span className="text-[9px] font-bold text-slate-500 mt-0.5">
            Software
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <div className="flex items-baseline gap-1">
            <span className="inline-flex items-center font-black text-lg tracking-tight">
              <span className="bg-[#F58220] text-white px-1 rounded-[2px] -skew-x-12">
                F
              </span>
              <span className="bg-[#1565C0] text-white px-1 rounded-[2px] -skew-x-12 mx-0.5">
                P
              </span>
              <span className="bg-[#16A34A] text-white px-1 rounded-[2px] -skew-x-12">
                T
              </span>
            </span>
            <span className="text-xs font-bold text-[#1565C0] italic">
              Software
            </span>
          </div>
        </div>
      );

    case "viettel":
      return isSquare ? (
        <div
          className={`${baseSquare} bg-white border border-slate-200 text-[#EE0033] px-1`}
        >
          <span className="font-black text-sm tracking-tight lowercase">
            viettel
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <span className="font-black text-2xl text-[#EE0033] tracking-tight lowercase">
            viettel
          </span>
        </div>
      );

    case "vnpay":
      return isSquare ? (
        <div className={`${baseSquare} bg-white border border-slate-200 px-1`}>
          <span className="font-black text-xs tracking-tight">
            <span className="text-[#E11D48]">VN</span>
            <span className="text-[#0D47A1]">PAY</span>
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <div className="flex items-center gap-1.5">
            <span className="w-4 h-4 rotate-45 bg-gradient-to-br from-[#E11D48] to-[#0D47A1] rounded-[3px] inline-block" />
            <span className="font-black text-base tracking-tight">
              <span className="text-[#E11D48]">VN</span>
              <span className="text-[#0D47A1]">PAY</span>
            </span>
          </div>
        </div>
      );

    case "nashtech":
      return isSquare ? (
        <div className={`${baseSquare} bg-white border border-slate-200 px-1`}>
          <span className="font-black text-[10px] text-[#BE123C] leading-tight text-center">
            NASH
            <br />
            TECH.
          </span>
        </div>
      ) : (
        <div className={baseWide}>
          <div className="border-2 border-[#BE123C] px-2 py-0.5 text-left leading-none">
            <span className="block font-black text-[11px] text-slate-900">
              NASH
            </span>
            <span className="block font-black text-[11px] text-[#BE123C]">
              TECH.
            </span>
          </div>
        </div>
      );

    case "seabreeze":
      return (
        <div
          className={`${baseSquare} bg-gradient-to-br from-[#0D9488] to-[#0284C7] text-white px-1`}
        >
          <span className="font-extrabold text-[10px] tracking-wide uppercase text-center leading-tight">
            SEA
            <br />
            BREEZE
          </span>
        </div>
      );

    case "songhan":
      return (
        <div
          className={`${baseSquare} bg-gradient-to-br from-[#7C3AED] to-[#4F46E5] text-white px-1`}
        >
          <span className="font-extrabold text-[10px] tracking-wide uppercase text-center leading-tight">
            GIA SƯ
            <br />
            SÔNG HÀN
          </span>
        </div>
      );

    case "danamedia":
      return (
        <div
          className={`${baseSquare} bg-gradient-to-br from-[#EC4899] to-[#F58220] text-white px-1`}
        >
          <span className="font-black text-[11px] tracking-tight uppercase text-center leading-tight">
            DANA
            <br />
            MEDIA
          </span>
        </div>
      );

    case "gongcha":
      return (
        <div className={`${baseSquare} bg-[#881337] text-amber-50 px-1`}>
          <span className="font-serif font-bold text-xs italic leading-tight text-center">
            Gong
            <br />
            cha
          </span>
        </div>
      );

    case "bsmart":
      return (
        <div className={`${baseSquare} bg-[#1565C0] text-white px-1`}>
          <span className="font-black text-[11px] tracking-tight text-center leading-tight">
            B-SMART
            <br />
            EDU
          </span>
        </div>
      );

    default:
      return (
        <div
          className={`${baseSquare} bg-[#EFF6FF] border border-blue-200/80 text-[#0D47A1]`}
        >
          <span className="font-black text-sm sm:text-base tracking-tight">
            {getCompanyInitials(companyName)}
          </span>
        </div>
      );
  }
}
