export type AiModelType = "text" | "code" | "image" | "video" | "multimodal";

export type AiModel = {
  slug: string;
  name: string;
  provider: string;
  type: AiModelType;
  url: string;
  description: string;
  freeTier: string;
  note?: string;
  tags: string[];
  openSource: boolean;
  featured?: boolean;
};

export const MODEL_TYPE_LABELS: Record<AiModelType, string> = {
  text: "Ngôn ngữ & trò chuyện",
  code: "Lập trình",
  image: "Tạo hình ảnh",
  video: "Tạo video",
  multimodal: "Đa phương thức",
};

export const MODEL_TYPE_OPTIONS: { value: AiModelType; label: string }[] = [
  { value: "text", label: "Ngôn ngữ & trò chuyện" },
  { value: "code", label: "Lập trình" },
  { value: "image", label: "Tạo hình ảnh" },
  { value: "video", label: "Tạo video" },
  { value: "multimodal", label: "Đa phương thức" },
];

// Danh sách khởi tạo lần đầu. Có thể thêm, sửa, xóa trong /admin.
export const MODEL_SEEDS: AiModel[] = [
  {
    slug: "gemini-flash",
    name: "Gemini Flash",
    provider: "Google",
    type: "text",
    url: "https://gemini.google.com",
    description: "Mô hình phản hồi nhanh của Google, hỗ trợ hỏi đáp, tóm tắt, đọc ảnh và tìm kiếm thông tin.",
    freeTier: "Dùng trong ứng dụng Gemini miễn phí; hạn mức tùy tài khoản và thay đổi theo thời điểm.",
    tags: ["Phản hồi nhanh", "Đa phương thức", "Có tìm kiếm"],
    openSource: false,
    featured: true,
  },
  {
    slug: "claude-sonnet",
    name: "Claude Sonnet",
    provider: "Anthropic",
    type: "text",
    url: "https://claude.ai",
    description: "Mô hình ngôn ngữ cân bằng, nổi bật về viết lách, đọc tài liệu dài, phân tích và lập luận.",
    freeTier: "Truy cập qua Claude miễn phí; giới hạn sử dụng được làm mới theo chu kỳ.",
    note: "Claude Code là sản phẩm riêng và có điều kiện truy cập khác với Claude trên web.",
    tags: ["Viết lách", "Phân tích", "Tài liệu dài"],
    openSource: false,
    featured: true,
  },
  {
    slug: "deepseek-v4",
    name: "DeepSeek V4",
    provider: "DeepSeek",
    type: "text",
    url: "https://chat.deepseek.com",
    description: "Mô hình suy luận cho các câu hỏi nhiều bước, toán, khoa học và hỗ trợ lập trình.",
    freeTier: "Dùng miễn phí trên web và ứng dụng; hạn mức không công bố cố định.",
    note: "Chính sách quyền riêng tư và nơi lưu trữ dữ liệu có thể khác khu vực; không gửi thông tin nhạy cảm.",
    tags: ["Lập luận", "Toán học", "Ngữ cảnh dài"],
    openSource: false,
  },
  {
    slug: "qwen-coder",
    name: "Qwen Coder",
    provider: "Alibaba Cloud",
    type: "code",
    url: "https://chat.qwen.ai",
    description: "Dòng mô hình tập trung vào sinh mã, giải thích code, sửa lỗi và hoàn thành tác vụ lập trình.",
    freeTier: "Có thể dùng miễn phí trên Qwen Chat hoặc thử mô hình mở qua Hugging Face; hạn mức tùy nền tảng.",
    tags: ["Sinh code", "Sửa lỗi", "Mã nguồn mở"],
    openSource: true,
    featured: true,
  },
  {
    slug: "gemini-image",
    name: "Nano Banana 2",
    provider: "Google",
    type: "image",
    url: "https://gemini.google.com",
    description: "Mô hình tạo và chỉnh sửa ảnh trong Gemini; có thể sửa ảnh bằng câu lệnh nhiều lượt.",
    freeTier: "Có hạn mức dùng trong Gemini miễn phí; số lượt thay đổi theo tài khoản và thời điểm.",
    note: "Ảnh có thể mang dấu nhận diện nội dung do AI tạo.",
    tags: ["Tạo ảnh", "Chỉnh sửa ảnh", "Câu lệnh tiếng Việt"],
    openSource: false,
    featured: true,
  },
  {
    slug: "gpt-image",
    name: "GPT Image",
    provider: "OpenAI",
    type: "image",
    url: "https://chatgpt.com",
    description: "Mô hình tạo ảnh qua hội thoại, hiểu yêu cầu nhiều chi tiết và chỉnh sửa theo phản hồi.",
    freeTier: "Có trong ChatGPT miễn phí với giới hạn riêng; ứng dụng sẽ báo khi cần chờ lượt tiếp theo.",
    tags: ["Tạo ảnh", "Sửa ảnh", "Tạo qua hội thoại"],
    openSource: false,
  },
  {
    slug: "flux-open",
    name: "FLUX (mô hình mở)",
    provider: "Black Forest Labs",
    type: "image",
    url: "https://huggingface.co/spaces",
    description: "Dòng mô hình tạo ảnh có thể chạy qua bản demo cộng đồng hoặc triển khai trên máy chủ riêng.",
    freeTier: "Dùng thử miễn phí trên một số bản demo Hugging Face; tự chạy mô hình cần phần cứng phù hợp.",
    note: "Điều khoản sử dụng khác nhau theo từng phiên bản FLUX — kiểm tra giấy phép trước khi dùng thương mại.",
    tags: ["Mã nguồn mở", "Tùy chỉnh", "Cộng đồng"],
    openSource: true,
  },
  {
    slug: "veo-video",
    name: "Veo 3.1 Lite",
    provider: "Google",
    type: "video",
    url: "https://flow.google.com",
    description: "Mô hình tạo video ngắn từ văn bản hoặc ảnh, có các chế độ chất lượng và thời lượng khác nhau.",
    freeTier: "Truy cập qua Google Flow với điểm miễn phí hằng ngày; số clip tùy mô hình và cài đặt.",
    note: "Giờ cao điểm có thể bị giới hạn; chính sách hình mờ tùy khu vực.",
    tags: ["Văn bản thành video", "Ảnh thành video", "Google Flow"],
    openSource: false,
  },
  {
    slug: "seedance-video",
    name: "Seedance 2.0",
    provider: "ByteDance",
    type: "video",
    url: "https://dreamina.capcut.com",
    description: "Mô hình video có thể kết hợp văn bản và hình ảnh tham chiếu để tạo cảnh có chuyển động.",
    freeTier: "Dùng qua Dreamina với điểm miễn phí làm mới theo ngày; hạn mức tùy khu vực.",
    note: "Video miễn phí có thể gắn hình mờ và bị giới hạn quyền sử dụng thương mại.",
    tags: ["Văn bản thành video", "Ảnh tham chiếu", "Dreamina"],
    openSource: false,
  },
  {
    slug: "llama-open",
    name: "Llama (mô hình mở)",
    provider: "Meta",
    type: "multimodal",
    url: "https://huggingface.co/models?search=llama",
    description: "Họ mô hình mở có nhiều kích thước, có thể tải về chạy cục bộ hoặc truy cập qua các nền tảng cộng đồng.",
    freeTier: "Mã nguồn mở để thử nghiệm; có thể chạy miễn phí trên máy cá nhân nếu đủ cấu hình.",
    note: "Giấy phép và quyền sử dụng khác nhau tùy phiên bản mô hình.",
    tags: ["Mô hình mở", "Chạy cục bộ", "Nhiều kích thước"],
    openSource: true,
  },
];
