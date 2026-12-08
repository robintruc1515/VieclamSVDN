export type District =
  | "Hải Châu"
  | "Thanh Khê"
  | "Sơn Trà"
  | "Ngũ Hành Sơn"
  | "Liên Chiểu"
  | "Cẩm Lệ"
  | "Hòa Vang";

export type University =
  | "ĐH Bách Khoa"
  | "ĐH Kinh Tế"
  | "ĐH Duy Tân"
  | "ĐH Sư Phạm"
  | "ĐH FPT"
  | "ĐH Ngoại Ngữ";

export type UniversityOption = University | "Khác";

export type ShiftType =
  | "Ca sáng"
  | "Ca chiều"
  | "Ca tối"
  | "Xoay ca/Linh hoạt"
  | "Thời vụ/Sự kiện";

export type JobCategory =
  | "Part-time"
  | "Thực tập sinh"
  | "Việc làm online"
  | "Gia sư"
  | "CTV Marketing"
  | "Bán hàng";

export type BrandKey =
  | "tiki"
  | "circlek"
  | "acb"
  | "tgdd"
  | "aztech"
  | "fpt"
  | "seabreeze"
  | "songhan"
  | "danamedia"
  | "gongcha"
  | "bsmart"
  | "viettel"
  | "vnpay"
  | "nashtech";

export interface Job {
  id: string;
  job_code?: string;
  title: string;
  company_name: string;
  company_logo?: string | null;
  brand_key: BrandKey | string;
  category: JobCategory;
  categories: JobCategory[];
  work_type: "Part-time" | "Thực tập" | "Online" | "Gia sư" | "CTV" | "Full-time";
  hashtags: string[];
  district: District;
  near_university: UniversityOption;
  distance_note: string;
  address: string;
  salary: string;
  shifts: ShiftType[];
  shift_detail: string;
  posted_at: string;
  created_at?: string;
  deadline?: string | null;
  views_count?: number;
  screening_questions?: string[];
  is_vip: boolean;
  is_verified: boolean;
  zalo_phone: string;
  vacancies: number;
  description: string[];
  requirements: string[];
  benefits: string[];
}

export interface CategoryItem {
  id: JobCategory | "ALL";
  label: string;
  countLabel: string;
  iconName:
    | "clock"
    | "graduation"
    | "laptop"
    | "book"
    | "megaphone"
    | "bag"
    | "grid";
  colorHex: string;
  bgTint: string;
}

export interface DistrictStat {
  district: District;
  countLabel: string;
}

export interface FeaturedEmployer {
  id: string;
  name: string;
  brand_key: BrandKey;
  openJobs: number;
}

export interface CareerGuideArticle {
  id: string;
  category: "KỸ NĂNG" | "PHỎNG VẤN" | "KINH NGHIỆM" | "THỊ TRƯỜNG";
  title: string;
  date: string;
  views: string;
  image: string;
  summary: string;
  tips: string[];
}

export const DISTRICTS: District[] = [
  "Hải Châu",
  "Thanh Khê",
  "Sơn Trà",
  "Ngũ Hành Sơn",
  "Liên Chiểu",
  "Cẩm Lệ",
  "Hòa Vang",
];

export const UNIVERSITIES: University[] = [
  "ĐH Bách Khoa",
  "ĐH Kinh Tế",
  "ĐH Duy Tân",
  "ĐH Sư Phạm",
  "ĐH FPT",
  "ĐH Ngoại Ngữ",
];

export const POST_JOB_UNIVERSITIES: UniversityOption[] = [
  ...UNIVERSITIES,
  "Khác",
];

export const SHIFTS: ShiftType[] = [
  "Ca sáng",
  "Ca chiều",
  "Ca tối",
  "Xoay ca/Linh hoạt",
  "Thời vụ/Sự kiện",
];

export const JOB_CATEGORIES: JobCategory[] = [
  "Part-time",
  "Thực tập sinh",
  "Việc làm online",
  "Gia sư",
  "CTV Marketing",
  "Bán hàng",
];

export const POPULAR_HASHTAGS: { label: string; tag: string }[] = [
  { label: "# Part-time", tag: "Part-time" },
  { label: "# Thực tập", tag: "Thực tập" },
  { label: "# Online", tag: "Online" },
  { label: "# Marketing", tag: "Marketing" },
  { label: "# Gia sư", tag: "Gia sư" },
  { label: "# CTV", tag: "CTV" },
  { label: "# Bán hàng", tag: "Bán hàng" },
];

export const CATEGORY_CARDS: CategoryItem[] = [
  {
    id: "Part-time",
    label: "Part-time",
    countLabel: "987 việc làm",
    iconName: "clock",
    colorHex: "#F58220",
    bgTint: "#FFF7ED",
  },
  {
    id: "Thực tập sinh",
    label: "Thực tập sinh",
    countLabel: "532 việc làm",
    iconName: "graduation",
    colorHex: "#1565C0",
    bgTint: "#EFF6FF",
  },
  {
    id: "Việc làm online",
    label: "Việc làm online",
    countLabel: "423 việc làm",
    iconName: "laptop",
    colorHex: "#16A34A",
    bgTint: "#F0FDF4",
  },
  {
    id: "Gia sư",
    label: "Gia sư",
    countLabel: "312 việc làm",
    iconName: "book",
    colorHex: "#9333EA",
    bgTint: "#FAF5FF",
  },
  {
    id: "CTV Marketing",
    label: "CTV Marketing",
    countLabel: "256 việc làm",
    iconName: "megaphone",
    colorHex: "#EC4899",
    bgTint: "#FDF2F8",
  },
  {
    id: "Bán hàng",
    label: "Bán hàng",
    countLabel: "614 việc làm",
    iconName: "bag",
    colorHex: "#0D9488",
    bgTint: "#F0FDFA",
  },
  {
    id: "ALL",
    label: "Xem tất cả",
    countLabel: "2.124+ việc làm",
    iconName: "grid",
    colorHex: "#F58220",
    bgTint: "#FFF7ED",
  },
];

export const SIDEBAR_LOCATIONS: DistrictStat[] = [
  { district: "Hải Châu", countLabel: "412 việc làm" },
  { district: "Thanh Khê", countLabel: "368 việc làm" },
  { district: "Sơn Trà", countLabel: "297 việc làm" },
  { district: "Ngũ Hành Sơn", countLabel: "245 việc làm" },
  { district: "Liên Chiểu", countLabel: "189 việc làm" },
];

export const FEATURED_EMPLOYERS: FeaturedEmployer[] = [
  { id: "emp-fpt", name: "FPT Software", brand_key: "fpt", openJobs: 24 },
  { id: "emp-acb", name: "Ngân hàng ACB", brand_key: "acb", openJobs: 15 },
  { id: "emp-viettel", name: "Viettel Đà Nẵng", brand_key: "viettel", openJobs: 19 },
  { id: "emp-tiki", name: "Tiki Trading", brand_key: "tiki", openJobs: 12 },
  { id: "emp-vnpay", name: "VNPAY", brand_key: "vnpay", openJobs: 9 },
  { id: "emp-tgdd", name: "Thế Giới Di Động", brand_key: "tgdd", openJobs: 31 },
  { id: "emp-nashtech", name: "NashTech", brand_key: "nashtech", openJobs: 14 },
  { id: "emp-circlek", name: "Circle K", brand_key: "circlek", openJobs: 27 },
];

export const CAREER_GUIDES: CareerGuideArticle[] = [
  {
    id: "cach-viet-cv-xin-viec-an-tuong",
    category: "KỸ NĂNG",
    title: "Cách viết CV xin việc ấn tượng cho sinh viên mới ra trường",
    date: "20/11/2026",
    views: "1.2k",
    image: "/images/guide-cv.jpg",
    summary:
      "Chưa có nhiều kinh nghiệm làm việc không có nghĩa là CV của bạn trống trải. Hãy tận dụng đồ án môn học, hoạt động CLB và kỹ năng mềm.",
    tips: [
      "Đặt mục tiêu nghề nghiệp ngắn gọn 2–3 dòng, bám sát vị trí ứng tuyển thay vì viết chung chung.",
      "Đưa các dự án môn học, hoạt động Đoàn - Hội, CLB sinh viên tại Đà Nẵng lên trước kèm con số kết quả cụ thể.",
      "Giữ bố cục gọn trong 1 trang A4, xuất file PDF đặt tên chuyên nghiệp: HoTen_ViTriUngTuyen.pdf.",
    ],
  },
  {
    id: "bi-quyet-tra-loi-phong-van",
    category: "PHỎNG VẤN",
    title: "Bí quyết trả lời câu hỏi phỏng vấn thường gặp",
    date: "18/11/2026",
    views: "856",
    image: "/images/guide-interview.jpg",
    summary:
      "Tổng hợp bộ câu hỏi nhà tuyển dụng tại Đà Nẵng thường đặt ra cho thực tập sinh và nhân viên bán thời gian kèm gợi ý trả lời tự nhiên.",
    tips: [
      "Tìm hiểu kỹ sản phẩm, fanpage và địa chỉ chi nhánh công ty/cửa hàng trước buổi hẹn 1 ngày.",
      "Chủ động chia sẻ rõ lịch học tín chỉ để thống nhất khung giờ xoay ca minh bạch ngay từ đầu.",
      "Áp dụng công thức STAR (Tình huống - Nhiệm vụ - Hành động - Kết quả) khi kể về trải nghiệm làm việc nhóm.",
    ],
  },
  {
    id: "kinh-nghiem-tim-viec-part-time",
    category: "KINH NGHIỆM",
    title: "Kinh nghiệm tìm việc Part-time hiệu quả cho sinh viên",
    date: "15/11/2026",
    views: "1.1k",
    image: "/images/guide-parttime.jpg",
    summary:
      "Làm sao vừa kiếm thêm thu nhập trang trải sinh hoạt phí tại Đà Nẵng, vừa giữ điểm GPA tốt và tránh tuyệt đối các bẫy lừa đảo thu phí?",
    tips: [
      "Ưu tiên việc làm trong bán kính 2–3km quanh trường hoặc khu trọ để tiết kiệm thời gian di chuyển ca tối.",
      "Tuyệt đối từ chối mọi yêu cầu đóng phí giữ chỗ, phí đồng phục hay cọc hồ sơ trước khi nhận việc.",
      "Chọn công việc bổ trợ kỹ năng cho ngành học (VD: lễ tân khách sạn nếu học Du lịch - Ngoại ngữ, trợ giảng nếu học Sư phạm).",
    ],
  },
  {
    id: "top-nganh-nghe-hot-tai-da-nang",
    category: "THỊ TRƯỜNG",
    title: "Top ngành nghề hot tại Đà Nẵng dành cho sinh viên",
    date: "12/11/2026",
    views: "987",
    image: "/images/guide-market.jpg",
    summary:
      "Bức tranh nhu cầu tuyển dụng bán thời gian và thực tập sinh tại Đà Nẵng: Du lịch - Khách sạn, CNTT, Thương mại điện tử và Giáo dục dẫn đầu.",
    tips: [
      "Khối CNTT & Phần mềm (FPT Complex, Công viên Phần mềm Đà Nẵng) liên tục tuyển thực tập sinh có phụ cấp từ năm 3.",
      "Khối Dịch vụ - Du lịch ven biển Sơn Trà, Ngũ Hành Sơn tăng mạnh nhu cầu sinh viên biết giao tiếp tiếng Anh, Hàn, Trung.",
      "Các vị trí CTV Content TikTok, Livestream và Marketing linh hoạt thời gian đang có mức thu nhập rất cạnh tranh.",
    ],
  },
];

export const MOCK_JOBS: Job[] = [
  {
    id: "nhan-vien-cskh-part-time-tiki",
    title: "Nhân viên CSKH Part-time",
    company_name: "Tiki Trading",
    brand_key: "tiki",
    category: "Part-time",
    categories: ["Part-time", "Việc làm online"],
    work_type: "Part-time",
    hashtags: ["Part-time", "Online"],
    district: "Hải Châu",
    near_university: "ĐH Duy Tân",
    distance_note: "Cách ĐH Duy Tân cơ sở Nguyễn Văn Linh ~500m",
    address: "Tầng 6 Tòa nhà Bạch Đằng Complex, Quận Hải Châu, Đà Nẵng",
    salary: "24.000 - 28.000đ/giờ",
    shifts: ["Ca sáng", "Ca chiều", "Ca tối", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Đăng ký linh hoạt 4 - 5 ca/tuần (Ca sáng 08:00 - 12:00 | Ca chiều 13:00 - 17:00 | Ca tối 18:00 - 22:00)",
    posted_at: "Đăng 2 giờ trước",
    is_vip: true,
    is_verified: true,
    zalo_phone: "0905128345",
    vacancies: 5,
    description: [
      "Tiếp nhận và phản hồi tin nhắn của khách hàng qua hệ thống Livechat liên quan đến tình trạng đơn hàng, đổi trả sản phẩm.",
      "Ghi nhận thông tin phản ánh lên phần mềm CRM theo mẫu hướng dẫn sẵn có.",
      "Phối hợp cùng bộ phận vận chuyển khu vực Đà Nẵng kiểm tra tiến độ giao nhận.",
    ],
    requirements: [
      "Sinh viên các trường Đại học, Cao đẳng tại Đà Nẵng; gõ phím nhanh, diễn đạt tiếng Việt lịch sự, rõ ràng.",
      "Có laptop cá nhân (sau 2 tuần đào tạo tại văn phòng có thể đăng ký ca làm online tại nhà).",
      "Kiên nhẫn, thái độ cầu thị khi hỗ trợ khách hàng.",
    ],
    benefits: [
      "Thu nhập 24.000 - 28.000đ/giờ + thưởng KPI chất lượng phản hồi cuối tháng.",
      "Được đào tạo bài bản kỹ năng giao tiếp khách hàng và sử dụng hệ thống CRM chuyên nghiệp.",
      "Văn phòng trung tâm Hải Châu hiện đại, có quầy trà và cà phê miễn phí.",
    ],
  },
  {
    id: "nhan-vien-ban-hang-ca-toi-circle-k",
    title: "Nhân viên bán hàng ca tối",
    company_name: "Circle K Việt Nam",
    brand_key: "circlek",
    category: "Part-time",
    categories: ["Part-time", "Bán hàng"],
    work_type: "Part-time",
    hashtags: ["Part-time", "Bán hàng"],
    district: "Ngũ Hành Sơn",
    near_university: "ĐH Kinh Tế",
    distance_note: "Cách cổng ĐH Kinh Tế Đà Nẵng ~300m",
    address: "58 Nguyễn Văn Thoại / Châu Thị Vĩnh Tế, P. Mỹ An, Quận Ngũ Hành Sơn, Đà Nẵng",
    salary: "22.000 - 25.000đ/giờ",
    shifts: ["Ca chiều", "Ca tối", "Xoay ca/Linh hoạt", "Thời vụ/Sự kiện"],
    shift_detail:
      "Ca chiều: 14:00 - 18:30 | Ca tối: 18:00 - 22:30 (Ưu tiên sinh viên đăng ký xoay ca linh hoạt theo lịch học)",
    posted_at: "Đăng 3 giờ trước",
    is_vip: true,
    is_verified: true,
    zalo_phone: "0935672891",
    vacancies: 4,
    description: [
      "Thanh toán hóa đơn tại quầy POS bằng tiền mặt, thẻ và mã QR cho khách hàng.",
      "Chế biến các món ăn nhanh đơn giản theo quy chuẩn cửa hàng và châm hàng hóa lên kệ mát.",
      "Giữ gìn không gian cửa hàng sạch sẽ, ngăn nắp trong ca trực.",
    ],
    requirements: [
      "Nam/Nữ sinh viên từ 18 tuổi trở lên, trung thực, nhanh nhẹn, giao tiếp thân thiện.",
      "Không yêu cầu kinh nghiệm — được Cửa hàng trưởng hướng dẫn trực tiếp trong 3 ca đầu.",
      "Có thể làm tối thiểu 4 ca/tuần.",
    ],
    benefits: [
      "Lương trả đúng hạn qua tài khoản ngân hàng, nhân 200% - 300% vào ngày Lễ, Tết.",
      "Linh hoạt sắp xếp chi nhánh gần chỗ trọ nhất (Ngũ Hành Sơn, Sơn Trà, Hải Châu).",
      "Cơ hội thăng tiến lên Trưởng ca bán thời gian sau 4 tháng làm tốt.",
    ],
  },
  {
    id: "thuc-tap-sinh-khach-hang-ca-nhan-acb",
    title: "Thực tập sinh Khách hàng cá nhân",
    company_name: "Ngân hàng ACB",
    brand_key: "acb",
    category: "Thực tập sinh",
    categories: ["Thực tập sinh"],
    work_type: "Thực tập",
    hashtags: ["Thực tập"],
    district: "Hải Châu",
    near_university: "ĐH Kinh Tế",
    distance_note: "Chi nhánh trung tâm đường Bạch Đằng, Hải Châu",
    address: "218 Bạch Đằng, P. Phước Ninh, Quận Hải Châu, Đà Nẵng",
    salary: "Hỗ trợ 3 - 4.5 triệu",
    shifts: ["Ca sáng", "Ca chiều", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Tối thiểu 5 buổi hành chính/tuần (Sáng 08:00 - 11:30 | Chiều 13:30 - 17:00), tạo điều kiện nghỉ buổi có lịch thi tại trường",
    posted_at: "Đăng 5 giờ trước",
    is_vip: true,
    is_verified: true,
    zalo_phone: "0914238901",
    vacancies: 6,
    description: [
      "Hỗ trợ chuyên viên Quan hệ khách hàng chuẩn bị hồ sơ mở tài khoản, thẻ tín dụng và hồ sơ tín dụng cá nhân.",
      "Hướng dẫn khách hàng trải nghiệm ngân hàng số ACB ONE tại sảnh giao dịch.",
      "Tham gia chương trình đào tạo nghiệp vụ Ngân hàng thực tế kéo dài 8 tuần.",
    ],
    requirements: [
      "Sinh viên năm 3, năm 4 chuyên ngành Tài chính - Ngân hàng, Quản trị Kinh doanh, Kế toán, Kinh tế.",
      "Tác phong lịch sự, giao tiếp tự tin, ham học hỏi.",
      "Cam kết tham gia tối thiểu 2 tháng thực tập.",
    ],
    benefits: [
      "Phụ cấp thực tập 3.000.000đ - 4.500.000đ/tháng theo hiệu quả công việc.",
      "Hỗ trợ đầy đủ số liệu và dấu mộc xác nhận báo cáo thực tập tốt nghiệp.",
      "Ưu tiên xét tuyển thẳng vào vị trí Nhân viên chính thức tại ACB Đà Nẵng sau khi ra trường.",
    ],
  },
  {
    id: "ctv-tu-van-ban-hang-the-gioi-di-dong",
    title: "CTV Tư vấn bán hàng",
    company_name: "Thế Giới Di Động",
    brand_key: "tgdd",
    category: "Bán hàng",
    categories: ["Bán hàng", "Part-time"],
    work_type: "CTV",
    hashtags: ["CTV", "Bán hàng", "Part-time"],
    district: "Thanh Khê",
    near_university: "ĐH Duy Tân",
    distance_note: "Cách ĐH Duy Tân cơ sở Quang Trung ~600m",
    address: "325 Điện Biên Phủ / Lê Duẩn, Quận Thanh Khê, Đà Nẵng",
    salary: "25.000đ/giờ + thưởng",
    shifts: ["Ca sáng", "Ca chiều", "Ca tối", "Xoay ca/Linh hoạt", "Thời vụ/Sự kiện"],
    shift_detail:
      "Xoay ca 4 - 5 tiếng/ngày (Ca sáng 08:00 - 12:30 | Ca chiều 13:00 - 17:30 | Ca tối 17:30 - 22:00)",
    posted_at: "Đăng 6 giờ trước",
    is_vip: true,
    is_verified: true,
    zalo_phone: "0905889123",
    vacancies: 4,
    description: [
      "Đón tiếp khách hàng, tư vấn tính năng cơ bản của điện thoại, phụ kiện tai nghe, sạc dự phòng tại siêu thị.",
      "Hỗ trợ khách dán màn hình, cài đặt ứng dụng cơ bản và hướng dẫn thanh toán.",
      "Trưng bày kệ trải nghiệm sản phẩm luôn sáng đẹp, đúng chuẩn.",
    ],
    requirements: [
      "Năng động, yêu thích đồ công nghệ, luôn tươi cười khi tiếp xúc khách hàng.",
      "Ngoại hình gọn gàng, giao tiếp rõ ràng.",
      "Ưu tiên sinh viên muốn gắn bó lâu dài trên 4 tháng.",
    ],
    benefits: [
      "Lương giờ 25.000đ + thưởng doanh số phụ kiện hấp dẫn (thu nhập 3.5 - 5.5 triệu/tháng).",
      "Môi trường làm việc chuyên nghiệp, điều hòa mát mẻ, đồng nghiệp trẻ trung.",
      "Được đào tạo kỹ năng bán hàng & chăm sóc khách hàng chuẩn tập đoàn MWG.",
    ],
  },
  {
    id: "nhan-vien-thiet-ke-do-hoa-aztech",
    title: "CTV Thiết kế đồ họa & Social Media",
    company_name: "AZTECH Việt Nam",
    brand_key: "aztech",
    category: "CTV Marketing",
    categories: ["CTV Marketing", "Việc làm online"],
    work_type: "CTV",
    hashtags: ["Marketing", "CTV", "Online"],
    district: "Hải Châu",
    near_university: "ĐH Ngoại Ngữ",
    distance_note: "Làm linh hoạt Hybrid (lên VP 2 buổi/tuần tại Hải Châu)",
    address: "78 Nguyễn Hữu Thọ, P. Hòa Thuận Tây, Quận Hải Châu, Đà Nẵng",
    salary: "4 - 7 triệu/tháng",
    shifts: ["Ca sáng", "Ca chiều", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Làm việc linh hoạt theo deadline sản phẩm; họp sáng Thứ 2 & Thứ 5 tại văn phòng",
    posted_at: "Đăng 1 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0987412365",
    vacancies: 2,
    description: [
      "Thiết kế ấn phẩm truyền thông Fanpage, banner chiến dịch quảng cáo và poster sự kiện cho khách hàng F&B, Giáo dục tại Đà Nẵng.",
      "Phối hợp cùng team Content lên ý tưởng visual trẻ trung, bắt kịp xu hướng.",
      "Chỉnh sửa layout ngắn gọn cho các video ngắn Reels / TikTok khi cần.",
    ],
    requirements: [
      "Sử dụng tốt Canva Pro, Photoshop hoặc Illustrator / Figma cơ bản.",
      "Có gu thẩm mỹ hiện đại, gửi kèm 3 - 5 sản phẩm đã từng làm (đồ án trường hoặc CLB đều được).",
      "Đúng hạn deadline, chủ động trao đổi công việc.",
    ],
    benefits: [
      "Thu nhập 4.000.000đ - 7.000.000đ/tháng tính theo gói dự án + thưởng hiệu quả.",
      "Được Art Director nhiều năm kinh nghiệm review và nâng cấp portfolio thực chiến.",
      "Cấp tài khoản Adobe Creative Cloud & Canva Pro miễn phí của công ty.",
    ],
  },
  {
    id: "thuc-tap-sinh-frontend-fpt-software",
    title: "Thực tập sinh Lập trình Web Frontend (React/Next.js)",
    company_name: "FPT Software Đà Nẵng",
    brand_key: "fpt",
    category: "Thực tập sinh",
    categories: ["Thực tập sinh"],
    work_type: "Thực tập",
    hashtags: ["Thực tập"],
    district: "Ngũ Hành Sơn",
    near_university: "ĐH FPT",
    distance_note: "Ngay khu đô thị FPT City (có xe bus đưa đón nội thành)",
    address: "Tòa nhà FPT Complex, Đường Nam Kỳ Khởi Nghĩa, Quận Ngũ Hành Sơn, Đà Nẵng",
    salary: "Hỗ trợ 3.5 - 6 triệu",
    shifts: ["Ca sáng", "Ca chiều", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Thứ 2 - Thứ 6 (Hỗ trợ đăng ký tối thiểu 6 buổi/tuần đối với sinh viên còn nợ 1 - 2 môn trên trường)",
    posted_at: "Đăng 1 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0932198745",
    vacancies: 8,
    description: [
      "Tham gia khóa On-Job-Training (OJT) phát triển giao diện ứng dụng web doanh nghiệp với React, TypeScript và Tailwind CSS.",
      "Viết unit test cơ bản, review code trên GitLab dưới sự hướng dẫn 1-1 của Mentor Senior.",
      "Thực hành quy trình phát triển phần mềm Agile/Scrum chuẩn quốc tế.",
    ],
    requirements: [
      "Sinh viên năm 3, năm 4 ngành CNTT, Kỹ thuật Phần mềm (ĐH Bách Khoa, ĐH FPT, VKU, ĐH Duy Tân, ĐH Sư Phạm Kỹ Thuật).",
      "Nắm vững nền tảng HTML/CSS, JavaScript/TypeScript và React cơ bản.",
      "Đọc hiểu tài liệu kỹ thuật tiếng Anh tốt.",
    ],
    benefits: [
      "Học bổng/trợ cấp đào tạo từ 3.500.000đ - 6.000.000đ/tháng khi tham gia dự án.",
      "Xe shuttle bus FPT đưa đón miễn phí trên khắp các trục đường chính Đà Nẵng.",
      "Khuôn viên F-Complex có sân bóng, phòng gym, hồ bơi và khu ẩm thực giá ưu đãi.",
    ],
  },
  {
    id: "le-tan-khach-san-part-time-son-tra",
    title: "Lễ tân Khách sạn Ven biển Mỹ Khê (Part-time)",
    company_name: "Sea Breeze Boutique Hotel",
    brand_key: "seabreeze",
    category: "Part-time",
    categories: ["Part-time"],
    work_type: "Part-time",
    hashtags: ["Part-time"],
    district: "Sơn Trà",
    near_university: "ĐH Kinh Tế",
    distance_note: "Cách ĐH Kinh Tế ~1.6km, sát bãi biển Mỹ Khê",
    address: "36 Hà Bổng, P. Phước Mỹ, Quận Sơn Trà, Đà Nẵng",
    salary: "26.000 - 30.000đ/giờ",
    shifts: ["Ca chiều", "Ca tối", "Xoay ca/Linh hoạt", "Thời vụ/Sự kiện"],
    shift_detail:
      "Ca chiều: 14:00 - 18:30 | Ca tối: 18:00 - 22:30 (4 - 5 buổi/tuần)",
    posted_at: "Đăng 1 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0906341782",
    vacancies: 2,
    description: [
      "Hỗ trợ thủ tục check-in, check-out cho khách du lịch trong nước và quốc tế.",
      "Giới thiệu điểm tham quan, ẩm thực Đà Nẵng - Hội An và hỗ trợ đặt xe cho khách.",
      "Phối hợp với bộ phận buồng phòng cập nhật tình trạng phòng trống.",
    ],
    requirements: [
      "Giao tiếp tiếng Anh cơ bản tự tin (rất phù hợp cho sinh viên Du lịch, Ngoại ngữ, Kinh tế rèn phản xạ nói tiếng Anh).",
      "Tác phong lịch thiệp, nụ cười thân thiện.",
      "Biết thao tác máy tính văn phòng cơ bản.",
    ],
    benefits: [
      "Lương 26.000 - 30.000đ/giờ + tiền tip trực tiếp và hoa hồng dịch vụ tour.",
      "Môi trường văn minh, luyện tiếng Anh thực tế mỗi ngày với du khách quốc tế.",
      "Hỗ trợ xác nhận thực tập cho sinh viên chuyên ngành Quản trị Khách sạn.",
    ],
  },
  {
    id: "gia-su-tieng-anh-giao-tiep-thanh-khe",
    title: "Gia sư Tiếng Anh Giao tiếp & Ngữ pháp Lớp 8 (1 kèm 1)",
    company_name: "Trung tâm Gia sư Sông Hàn",
    brand_key: "songhan",
    category: "Gia sư",
    categories: ["Gia sư"],
    work_type: "Gia sư",
    hashtags: ["Gia sư", "Part-time"],
    district: "Thanh Khê",
    near_university: "ĐH Duy Tân",
    distance_note: "Khu vực đường Hàm Nghi - Lê Đình Lý, Thanh Khê",
    address: "K82 Hàm Nghi, P. Thạc Gián, Quận Thanh Khê, Đà Nẵng",
    salary: "140.000 - 160.000đ/buổi",
    shifts: ["Ca tối", "Xoay ca/Linh hoạt"],
    shift_detail:
      "3 buổi/tuần (Thứ 3 - Thứ 5 - Chủ nhật), 90 phút/buổi từ 19:00 - 20:30",
    posted_at: "Đăng 1 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0919543210",
    vacancies: 2,
    description: [
      "Kèm 1 học sinh lớp 8 củng cố ngữ pháp theo chương trình Global Success và luyện phản xạ phát âm.",
      "Hướng dẫn phương pháp ghi nhớ từ vựng và kiểm tra bài ngắn đầu mỗi buổi học.",
      "Cập nhật tình hình học tập của học sinh cho phụ huynh cuối mỗi tháng.",
    ],
    requirements: [
      "Sinh viên ngành Ngôn ngữ Anh, Sư phạm Anh hoặc có IELTS >= 6.0 / điểm thi ĐH môn Tiếng Anh >= 8.0.",
      "Nhiệt tình, kiên nhẫn, đúng giờ.",
      "Có xe đi lại chủ động.",
    ],
    benefits: [
      "Miễn phí nhận lớp 100% — cam kết tuyệt đối không thu phí cọc hay phí giới thiệu của sinh viên.",
      "Gia đình phụ huynh hiền lành, tôn trọng gia sư, hỗ trợ nước uống và góc dạy yên tĩnh.",
      "Tăng học phí sau 1 học kỳ nếu học sinh tiến bộ tốt.",
    ],
  },
  {
    id: "ctv-content-tiktok-marketing-online",
    title: "CTV Content TikTok & Trực Fanpage (Làm Online)",
    company_name: "DanaMedia Creative",
    brand_key: "danamedia",
    category: "CTV Marketing",
    categories: ["CTV Marketing", "Việc làm online"],
    work_type: "Online",
    hashtags: ["Online", "Marketing", "CTV"],
    district: "Sơn Trà",
    near_university: "ĐH Kinh Tế",
    distance_note: "Làm việc Online linh hoạt + họp nhóm 1 buổi/tuần tại Sơn Trà",
    address: "112 Phạm Văn Đồng, P. An Hải Bắc, Quận Sơn Trà, Đà Nẵng",
    salary: "3 - 4.5 triệu/tháng",
    shifts: ["Ca sáng", "Ca tối", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Làm việc từ xa tự chủ thời gian, đảm bảo phản hồi tin nhắn và đăng bài đúng lịch biên tập",
    posted_at: "Đăng 2 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0944812670",
    vacancies: 3,
    description: [
      "Lên kịch bản ngắn 30 - 45 giây review địa điểm ăn uống, du lịch Đà Nẵng và biên tập bằng CapCut.",
      "Viết bài đăng Fanpage hàng tuần và giải đáp bình luận, tin nhắn khách hàng theo bộ câu trả lời mẫu.",
      "Theo dõi tương tác bài đăng và đề xuất chủ đề bắt trend sinh viên.",
    ],
    requirements: [
      "Yêu thích mạng xã hội (TikTok, Facebook, Threads), biết dùng CapCut và Canva cơ bản.",
      "Khả năng viết lách tự nhiên, gần gũi với giới trẻ.",
      "Ưu tiên sinh viên ngành Marketing, Truyền thông đa phương tiện, Báo chí.",
    ],
    benefits: [
      "Lương cứng + thưởng bonus cho mỗi video/bài viết đạt tương tác cao.",
      "Làm online tại nhà hoặc quán cafe, không ảnh hưởng lịch học trên giảng đường.",
      "Được đào tạo thực tế về Meta Ads, TikTok Shop và cấp giấy chứng nhận thực tập nếu cần.",
    ],
  },
  {
    id: "pha-che-tra-sua-gong-cha-lien-chieu",
    title: "Nhân viên Pha chế & Thu ngân Trà sữa (Xoay ca)",
    company_name: "Gong Cha Hòa Khánh",
    brand_key: "gongcha",
    category: "Part-time",
    categories: ["Part-time", "Bán hàng"],
    work_type: "Part-time",
    hashtags: ["Part-time", "Bán hàng"],
    district: "Liên Chiểu",
    near_university: "ĐH Bách Khoa",
    distance_note: "Cách cổng ĐH Bách Khoa Đà Nẵng ~350m",
    address: "68 Ngô Sĩ Liên, P. Hòa Khánh Bắc, Quận Liên Chiểu, Đà Nẵng",
    salary: "22.000 - 26.000đ/giờ",
    shifts: ["Ca sáng", "Ca chiều", "Ca tối", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Ca sáng: 08:00 - 13:00 | Ca chiều: 13:00 - 18:00 | Ca tối: 18:00 - 22:30",
    posted_at: "Đăng 2 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0905776234",
    vacancies: 3,
    description: [
      "Tư vấn menu đồ uống, nhận order tại quầy thu ngân và qua ứng dụng giao đồ ăn.",
      "Ủ trà, nấu trân châu và pha chế theo công thức định lượng chuẩn của Gong Cha.",
      "Vệ sinh quầy pha chế gọn gàng khi giao ca.",
    ],
    requirements: [
      "Ưu tiên sinh viên khu vực Hòa Khánh (ĐH Bách Khoa, ĐH Sư Phạm) để thuận tiện đi về.",
      "Nhanh nhẹn, sạch sẽ, làm việc nhóm vui vẻ.",
      "Không yêu cầu kinh nghiệm pha chế trước đó.",
    ],
    benefits: [
      "Lương 22.000 - 26.000đ/giờ + thưởng chuyên cần 300.000đ/tháng + 1 ly đồ uống miễn phí mỗi ca.",
      "Đăng ký lịch làm việc linh hoạt theo tuần, hỗ trợ giảm ca mùa thi cuối kỳ.",
      "Đội ngũ nhân viên 100% là sinh viên thân thiện, dễ hòa nhập.",
    ],
  },
  {
    id: "gia-su-toan-tu-duy-lien-chieu",
    title: "Trợ giảng & Gia sư Toán Tư duy Thiếu nhi",
    company_name: "Học viện Toán B-Smart",
    brand_key: "bsmart",
    category: "Gia sư",
    categories: ["Gia sư", "Part-time"],
    work_type: "Gia sư",
    hashtags: ["Gia sư", "Part-time"],
    district: "Liên Chiểu",
    near_university: "ĐH Sư Phạm",
    distance_note: "Cách ĐH Sư Phạm Đà Nẵng ~450m",
    address: "412 Tôn Đức Thắng, P. Hòa Minh, Quận Liên Chiểu, Đà Nẵng",
    salary: "35.000 - 45.000đ/giờ",
    shifts: ["Ca chiều", "Ca tối"],
    shift_detail:
      "Ca tối trong tuần: 17:30 - 20:30 | Thứ 7 & Chủ nhật có thêm ca sáng và chiều",
    posted_at: "Đăng 2 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0978452109",
    vacancies: 3,
    description: [
      "Hỗ trợ giáo viên chính hướng dẫn học sinh tiểu học làm bài tập Toán tư duy trực quan tại lớp.",
      "Chấm bài theo đáp án có sẵn và ghi nhận sổ theo dõi tiến bộ từng buổi.",
      "Hỗ trợ đón và bàn giao học sinh an toàn cho phụ huynh.",
    ],
    requirements: [
      "Ưu tiên sinh viên ĐH Sư Phạm hoặc các bạn yêu thích trẻ nhỏ, có nền tảng môn Toán tốt.",
      "Kiên nhẫn, giọng nói rõ ràng, truyền đạt dễ hiểu.",
      "Đi làm đúng giờ trước ca dạy 15 phút.",
    ],
    benefits: [
      "Mức thù lao hấp dẫn 35.000 - 45.000đ/giờ, thanh toán đúng ngày mùng 5 hằng tháng.",
      "Được đào tạo phương pháp sư phạm hiện đại và kỹ năng quản lý lớp học.",
      "Lộ trình nâng lên Giáo viên đứng lớp chính (70.000 - 100.000đ/giờ) ngay từ năm 3.",
    ],
  },
  {
    id: "ctv-kiem-duyet-noi-dung-online-viettel",
    title: "CTV Nhập liệu & Kiểm duyệt Nội dung Số (Online)",
    company_name: "Viettel Commerce Đà Nẵng",
    brand_key: "viettel",
    category: "Việc làm online",
    categories: ["Việc làm online"],
    work_type: "Online",
    hashtags: ["Online", "CTV"],
    district: "Cẩm Lệ",
    near_university: "ĐH Ngoại Ngữ",
    distance_note: "Cách ĐH Ngoại Ngữ ~700m (Nhận bài làm Online tại nhà)",
    address: "198 Cách Mạng Tháng 8, P. Khuê Trung, Quận Cẩm Lệ, Đà Nẵng",
    salary: "22.000 - 26.000đ/giờ",
    shifts: ["Ca sáng", "Ca chiều", "Ca tối", "Xoay ca/Linh hoạt"],
    shift_detail:
      "Đăng ký khung giờ online tối thiểu 18 giờ/tuần trên cổng cộng tác viên (chủ động chọn ca bất kỳ)",
    posted_at: "Đăng 3 ngày trước",
    is_vip: false,
    is_verified: true,
    zalo_phone: "0905443812",
    vacancies: 5,
    description: [
      "Chuẩn hóa thông tin mô tả sản phẩm, gắn nhãn danh mục và kiểm tra chính tả dữ liệu trên hệ thống thương mại điện tử.",
      "Đánh dấu các nội dung/hình ảnh vi phạm tiêu chuẩn cộng đồng theo bộ quy tắc có sẵn.",
      "Báo cáo tiến độ sản lượng cuối mỗi ca trên dashboard trực tuyến.",
    ],
    requirements: [
      "Có máy tính cá nhân và kết nối Internet ổn định.",
      "Cẩn thận, tỉ mỉ, thao tác văn phòng (Word/Excel/Trình duyệt) nhanh nhạy.",
      "Tham gia 1 buổi hướng dẫn quy trình 2 tiếng tại văn phòng Cẩm Lệ trước khi nhận tài khoản làm tại nhà.",
    ],
    benefits: [
      "100% không đóng cọc hay thu bất kỳ khoản phí tài khoản nào.",
      "Làm việc tại nhà hoặc ký túc xá cực kỳ tiện lợi, đặc biệt phù hợp sinh viên không có xe máy.",
      "Thanh toán thù lao minh bạch mỗi 2 tuần theo giờ & sản lượng hoàn thành.",
    ],
  },
];

export function getSortedJobs(jobs: Job[]): Job[] {
  return [...jobs];
}

export function getJobById(id: string): Job | undefined {
  return MOCK_JOBS.find((job) => job.id === id);
}
