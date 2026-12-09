// Danh sách công cụ AI miễn phí do nawyin tuyển chọn.
// Hạn mức được đối chiếu với trang chính thức và các bài đánh giá cập nhật tháng 11–12/2026.

export type CategoryId = "video" | "code" | "image" | "music";
export type Pricing = "free" | "freemium" | "open-source";

export type AiTool = {
  slug: string;
  name: string;
  developer: string;
  url: string;
  description: string;
  /** Gói miễn phí gồm những gì */
  freeTier: string;
  /** Lưu ý quan trọng (hình mờ, bản quyền, quyền riêng tư…) */
  note?: string;
  tags: string[];
  pricing: Pricing;
  noSignup?: boolean;
  featured?: boolean;
  /** Tên miền dùng để lấy biểu tượng nếu khác tên miền của đường dẫn */
  iconDomain?: string;
  /** Ưu điểm nổi bật của công cụ */
  pros?: string[];
  /** Nhược điểm cần lưu ý */
  cons?: string[];
};

export type ToolCategory = {
  id: CategoryId;
  anchor: string;
  order: number;
  title: string;
  summary: string;
  description: string;
  update: string;
  tools: AiTool[];
};

export type ToolStats = { likes: number; visits: number };
export type ToolStatsMap = Record<string, ToolStats>;

export const PRICING_LABELS: Record<Pricing, string> = {
  free: "Miễn phí hoàn toàn",
  freemium: "Miễn phí có giới hạn",
  "open-source": "Mã nguồn mở",
};

export const CATEGORIES: ToolCategory[] = [
  {
    id: "video",
    anchor: "ai-tao-video",
    order: 1,
    title: "AI tạo video",
    summary: "Biến câu chữ hoặc hình ảnh thành video có chuyển động, âm thanh và lời thoại.",
    description:
      "Chỉ cần mô tả bằng lời hoặc tải lên một bức ảnh, AI sẽ dựng thành video ngắn có chuyển động, âm thanh, thậm chí cả lời thoại — không cần máy quay hay kỹ năng dựng phim.",
    update:
      "Ứng dụng Sora của OpenAI đã đóng cửa từ 26/4/2026 (API ngừng từ 24/9/2026) — hãy cảnh giác với các trang quảng cáo “Sora miễn phí”. Hiện Google Flow là lựa chọn miễn phí ổn định nhất với 50 điểm mỗi ngày.",
    tools: [
      {
        slug: "google-flow",
        name: "Google Flow",
        developer: "Google",
        url: "https://flow.google.com",
        description:
          "Công cụ làm phim AI của Google chạy Veo 3.1 và Gemini Omni: tạo clip 4–10 giây có âm thanh, lời thoại rồi ghép các cảnh thành phim ngắn.",
        freeTier: "50 điểm mỗi ngày cho mọi tài khoản Google — khoảng 5 clip Veo 3.1 Lite 720p.",
        note: "Cần từ 18 tuổi. Giờ cao điểm (khoảng 21h–24h giờ Việt Nam) tài khoản miễn phí có thể bị tạm khóa tạo video; video tạo tại Việt Nam tự động gắn hình mờ.",
        tags: ["Văn bản thành video", "Ảnh thành video", "Có âm thanh"],
        pricing: "freemium",
        featured: true,
        iconDomain: "labs.google",
      },
      {
        slug: "dreamina",
        name: "Dreamina (CapCut)",
        developer: "ByteDance",
        url: "https://dreamina.capcut.com",
        description:
          "Ứng dụng sáng tạo của CapCut — cách miễn phí chính thức để dùng Seedance 2.0, mô hình video rất mạnh về chuyển động và nhân vật.",
        freeTier:
          "Điểm miễn phí làm mới mỗi ngày (120 điểm/ngày tại Mỹ, khu vực khác có thể khác), dùng chung cho video và ảnh Seedream.",
        note: "Video tải về ở gói miễn phí có hình mờ Dreamina; điều khoản hạn chế dùng thương mại.",
        tags: ["Văn bản thành video", "Ảnh thành video", "Seedance 2.0"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "meta-ai-vibes",
        name: "Meta AI (Vibes)",
        developer: "Meta",
        url: "https://www.meta.ai",
        description:
          "Tạo video AI hoặc làm ảnh chuyển động ngay trong ứng dụng Meta AI, remix video trên bảng tin Vibes, thêm nhạc rồi chia sẻ lên Facebook, Instagram.",
        freeTier: "Miễn phí trong giới hạn sử dụng hằng ngày (Meta không công bố con số cụ thể).",
        tags: ["Văn bản thành video", "Ảnh thành video", "Thêm nhạc"],
        pricing: "freemium",
      },
      {
        slug: "kling-ai",
        name: "Kling AI",
        developer: "Kuaishou",
        url: "https://kling.ai",
        description:
          "Mô hình Kling 3.0 nổi tiếng với chuyển động chân thực, góc máy điện ảnh; tạo video từ ảnh và giữ nhân vật nhất quán qua nhiều cảnh.",
        freeTier:
          "Gói Basic 0đ dùng điểm tặng khi đăng ký và theo các đợt khuyến mãi, sự kiện (số lượng thay đổi theo thời điểm).",
        note: "Bản miễn phí tối đa 720p, có hình mờ và không được dùng thương mại.",
        tags: ["Văn bản thành video", "Ảnh thành video", "Chất lượng điện ảnh"],
        pricing: "freemium",
      },
      {
        slug: "pixverse",
        name: "PixVerse",
        developer: "PixVerse",
        url: "https://pixverse.ai",
        description:
          "Chuyên video ngắn kiểu mạng xã hội: hiệu ứng viral, phong cách anime, mẫu dựng sẵn — tạo từ văn bản hoặc ảnh chỉ với vài cú nhấp.",
        freeTier: "60 điểm khi đăng ký + 30 điểm làm mới mỗi ngày (tối đa 540p).",
        note: "Video miễn phí có hình mờ; nên tắt âm thanh hoặc hạ độ phân giải để đủ điểm tạo clip.",
        tags: ["Hiệu ứng viral", "Anime", "Ảnh thành video"],
        pricing: "freemium",
      },
      {
        slug: "krea-ai",
        name: "Krea AI",
        developer: "Krea",
        url: "https://www.krea.ai",
        description:
          "Nền tảng gom nhiều mô hình video và ảnh hàng đầu vào một giao diện, kèm công cụ chỉnh sửa và tăng độ phân giải.",
        freeTier: "100 đơn vị tính toán mỗi ngày, đủ cho vài clip ngắn trên các mô hình giá rẻ.",
        note: "Krea không gắn hình mờ, kể cả ở gói miễn phí; muốn dùng thương mại cần gói trả phí.",
        tags: ["Nhiều mô hình", "Không hình mờ", "Video và ảnh"],
        pricing: "freemium",
      },
      {
        slug: "hailuo-ai",
        name: "Hailuo AI",
        developer: "MiniMax",
        url: "https://hailuoai.video",
        description:
          "Mô hình Hailuo 3.0 tạo clip 4–15 giây sắc nét, mạnh về biểu cảm và chuyển động nhân vật; biến ảnh thành video rất nhanh.",
        freeTier:
          "Gói điểm chào mừng một lần cho tài khoản mới (hết hạn sau 3 ngày); thường tặng lượt dùng thử mỗi khi ra mô hình mới.",
        note: "Video miễn phí có hình mờ, xếp hàng tối đa 3 tác vụ và chạy lần lượt từng video.",
        tags: ["Ảnh thành video", "Nhân vật", "Hailuo 3.0"],
        pricing: "freemium",
      },
      {
        slug: "vidu",
        name: "Vidu",
        developer: "Shengshu",
        url: "https://www.vidu.com",
        description:
          "Tạo video từ văn bản, ảnh hoặc nhiều ảnh tham chiếu để giữ nhân vật và bối cảnh nhất quán — hợp làm hoạt hình, video kể chuyện.",
        freeTier: "Điểm dùng thử khi đăng ký + điểm thưởng khi đăng nhập mỗi ngày.",
        note: "Bản miễn phí tối đa 720p, có hình mờ ở góc và không được dùng thương mại.",
        tags: ["Ảnh tham chiếu", "Hoạt hình", "Ảnh thành video"],
        pricing: "freemium",
      },
      {
        slug: "runway",
        name: "Runway",
        developer: "Runway",
        url: "https://runway.com",
        description:
          "Bộ công cụ làm phim AI chuyên nghiệp: tạo video, điều khiển góc máy, chỉnh sửa và hiệu ứng — được nhiều nhà làm phim, quảng cáo sử dụng.",
        freeTier: "125 điểm dùng thử một lần, không làm mới (đủ cho vài clip ngắn).",
        note: "Video ở gói miễn phí có hình mờ Runway.",
        tags: ["Chuyên nghiệp", "Chỉnh sửa video", "Ảnh thành video"],
        pricing: "freemium",
      },
      {
        slug: "luma-dream-machine",
        name: "Luma Dream Machine",
        developer: "Luma AI",
        url: "https://lumalabs.ai/dream-machine",
        description:
          "Mô hình Ray3.14 cho chuyển động mượt, ánh sáng điện ảnh; tạo video từ văn bản, từ ảnh và kéo dài cảnh quay.",
        freeTier: "Gói miễn phí tạo video ở chế độ bản nháp và ảnh 720p.",
        note: "Sản phẩm miễn phí có hình mờ và chỉ dùng cho dự án cá nhân.",
        tags: ["Văn bản thành video", "Điện ảnh", "Bản nháp"],
        pricing: "freemium",
      },
      {
        slug: "heygen",
        name: "HeyGen",
        developer: "HeyGen",
        url: "https://www.heygen.com",
        description:
          "Tạo video người dẫn ảo (avatar) đọc kịch bản, lồng tiếng và dịch video sang nhiều ngôn ngữ, có cả tiếng Việt — hợp làm video bán hàng, đào tạo.",
        freeTier: "3 video mỗi tháng, mỗi video dài tối đa 1 phút.",
        note: "Video miễn phí có hình mờ HeyGen.",
        tags: ["Người dẫn ảo", "Lồng tiếng", "Hỗ trợ tiếng Việt"],
        pricing: "freemium",
      },
      {
        slug: "wan-video",
        name: "Wan 2.2",
        developer: "Alibaba",
        url: "https://github.com/Wan-Video/Wan2.2",
        description:
          "Mô hình video mã nguồn mở (giấy phép Apache 2.0) của Alibaba: tải về chạy trên máy riêng, không giới hạn số lượng, không hình mờ.",
        freeTier: "Miễn phí hoàn toàn, không giới hạn — cần GPU mạnh (bản 5B cần từ 24GB VRAM).",
        tags: ["Mã nguồn mở", "Chạy trên máy", "Không giới hạn"],
        pricing: "open-source",
        noSignup: true,
        iconDomain: "wan.video",
      },
    ],
  },
  {
    id: "code",
    anchor: "ai-tao-code",
    order: 2,
    title: "AI tạo code",
    summary: "Viết, giải thích, sửa lỗi code hoặc dựng cả ứng dụng chỉ từ một đoạn mô tả.",
    description:
      "Từ gợi ý từng dòng code ngay trong trình soạn thảo đến tác tử AI tự dựng cả trang web, ứng dụng — bạn chỉ cần mô tả ý tưởng bằng tiếng Việt.",
    update:
      "Năm 2026 thay đổi rất nhiều: Gemini CLI và Gemini Code Assist bản cá nhân ngừng miễn phí từ 18/6/2026 (Google chuyển sang Antigravity), Windsurf đổi tên thành Devin Desktop, Cursor trở thành Grok Build từ 30/11/2026 và Amazon Q Developer đã đóng đăng ký miễn phí (thay bằng Kiro).",
    tools: [
      {
        slug: "github-copilot",
        name: "GitHub Copilot Free",
        developer: "GitHub (Microsoft)",
        url: "https://github.com/features/copilot",
        description:
          "Gợi ý code theo thời gian thực ngay trong VS Code, Visual Studio, JetBrains, Xcode…; kèm khung chat, chế độ agent và Copilot CLI trong terminal.",
        freeTier: "2.000 lượt gợi ý code mỗi tháng + hạn mức AI Credits cho chat và agent; không cần thẻ.",
        note: "Học sinh, sinh viên đã xác minh được dùng gói Copilot Student miễn phí với hạn mức cao hơn.",
        tags: ["Tiện ích VS Code", "Tự hoàn thành code", "Agent"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "google-antigravity",
        name: "Google Antigravity",
        developer: "Google",
        url: "https://antigravity.google",
        description:
          "IDE và CLI kiểu tác tử của Google: AI tự lên kế hoạch, viết code, chạy lệnh và kiểm thử ứng dụng; có tiện ích cho VS Code, JetBrains.",
        freeTier: "Gói Cá nhân 0đ: hạn mức làm mới hằng tuần, gợi ý Tab không giới hạn.",
        note: "Từ 30/11/2026, mô hình dùng được ở gói miễn phí là Gemini 4 Hydrogen.",
        tags: ["Agent", "IDE", "Dòng lệnh"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "chatgpt-codex",
        name: "ChatGPT & Codex",
        developer: "OpenAI",
        url: "https://chatgpt.com",
        description:
          "Hỏi đáp, giải thích và sửa lỗi code cùng ChatGPT; Codex là tác tử lập trình làm việc trực tiếp trên dự án của bạn qua ứng dụng máy tính.",
        freeTier: "Gói Free dùng hằng ngày; Codex có trong gói Free (đang mở dần, giới hạn không công bố).",
        tags: ["Chatbot", "Agent", "Giải thích code"],
        pricing: "freemium",
      },
      {
        slug: "claude",
        name: "Claude",
        developer: "Anthropic",
        url: "https://claude.ai",
        description:
          "Nổi tiếng viết code sạch và giải thích cặn kẽ; Artifacts cho xem trước trang web, ứng dụng nhỏ ngay trong khung chat, có chạy code.",
        freeTier: "Dùng mô hình Sonnet và Haiku; hạn mức làm mới mỗi 5 giờ và theo tuần.",
        note: "Claude Code (bản dòng lệnh) chỉ có ở gói trả phí.",
        tags: ["Chatbot", "Artifacts", "Viết code sạch"],
        pricing: "freemium",
      },
      {
        slug: "deepseek",
        name: "DeepSeek",
        developer: "DeepSeek",
        url: "https://chat.deepseek.com",
        description:
          "Chatbot mạnh về lập luận, toán và lập trình; nhận được đoạn code, tài liệu rất dài (ngữ cảnh tới 1 triệu token), có chế độ DeepThink.",
        freeTier: "Miễn phí hoàn toàn — không có gói trả phí cho bản chat.",
        note: "Dữ liệu được lưu tại Trung Quốc và có thể dùng để huấn luyện; đừng dán thông tin nhạy cảm.",
        tags: ["Chatbot", "Lập luận", "Ngữ cảnh dài"],
        pricing: "free",
      },
      {
        slug: "google-ai-studio",
        name: "Google AI Studio",
        developer: "Google",
        url: "https://aistudio.google.com",
        description:
          "Chế độ Build biến mô tả thành ứng dụng web hoàn chỉnh, tự gắn Firebase (đăng nhập, cơ sở dữ liệu); xuất ZIP hoặc đồng bộ GitHub.",
        freeTier:
          "Miễn phí trong hạn mức hằng ngày; tài khoản Google cá nhân được đăng tối đa 2 ứng dụng lên Cloud Run miễn phí.",
        note: "Câu lệnh ở gói miễn phí có thể được Google dùng để cải thiện sản phẩm.",
        tags: ["Tạo ứng dụng", "Gemini", "Firebase"],
        pricing: "freemium",
      },
      {
        slug: "bolt-new",
        name: "Bolt.new",
        developer: "StackBlitz",
        url: "https://bolt.new",
        description:
          "Mô tả ý tưởng là có ngay web, app full-stack chạy trên trình duyệt: có cơ sở dữ liệu, đăng nhập, hosting và đồng bộ GitHub.",
        freeTier: "1 triệu token mỗi tháng (tối đa 300.000 token/ngày); đăng web công khai kèm huy hiệu Bolt.",
        tags: ["Tạo ứng dụng", "Full-stack", "Hosting miễn phí"],
        pricing: "freemium",
      },
      {
        slug: "lovable",
        name: "Lovable",
        developer: "Lovable",
        url: "https://lovable.dev",
        description:
          "Xây ứng dụng web có đăng nhập, cơ sở dữ liệu chỉ bằng trò chuyện; đồng bộ GitHub — hợp làm sản phẩm mẫu (MVP) thật nhanh.",
        freeTier: "5 điểm xây dựng mỗi ngày (tối đa 30 điểm mỗi tháng).",
        note: "Ứng dụng ở gói miễn phí chỉ chia sẻ được cho tối đa 10 người được mời mỗi dự án.",
        tags: ["Tạo ứng dụng", "Không cần biết code", "GitHub"],
        pricing: "freemium",
      },
      {
        slug: "v0",
        name: "v0 by Vercel",
        developer: "Vercel",
        url: "https://v0.app",
        description:
          "Tạo giao diện React/Next.js đẹp mắt từ mô tả hoặc ảnh chụp màn hình, chỉnh trực quan bằng Design Mode rồi triển khai lên Vercel.",
        freeTier: "7 tin nhắn mỗi ngày + 5 USD điểm dùng thử một lần cho tài khoản mới.",
        tags: ["Giao diện web", "React/Next.js", "Triển khai Vercel"],
        pricing: "freemium",
      },
      {
        slug: "devin-desktop",
        name: "Devin Desktop (trước là Windsurf)",
        developer: "Cognition",
        url: "https://devin.ai/desktop",
        description:
          "Trình soạn thảo code AI kế thừa Windsurf: tự hoàn thành code thông minh, sửa trực tiếp trong file và tác tử AI xử lý cả dự án.",
        freeTier: "Gợi ý Tab và chỉnh sửa inline không giới hạn + hạn mức agent nhẹ.",
        tags: ["Trình soạn thảo AI", "Tự hoàn thành code", "Agent"],
        pricing: "freemium",
      },
      {
        slug: "grok-build",
        name: "Grok Build (trước là Cursor)",
        developer: "SpaceX AI",
        url: "https://cursor.com",
        description:
          "Trình soạn thảo code AI nổi tiếng Cursor, đổi tên thành Grok Build từ 30/11/2026: trò chuyện với cả dự án, tác tử AI sửa nhiều file cùng lúc.",
        freeTier: "Gói Free có số lượt chat và agent giới hạn (không công bố con số).",
        tags: ["Trình soạn thảo AI", "Agent", "Sửa nhiều file"],
        pricing: "freemium",
      },
      {
        slug: "kiro",
        name: "Kiro",
        developer: "AWS (Amazon)",
        url: "https://kiro.dev",
        description:
          "IDE và CLI lập trình theo đặc tả của AWS: AI viết yêu cầu, thiết kế rồi mới code — giúp dự án gọn gàng, dễ bảo trì.",
        freeTier: "50 điểm mỗi tháng; dùng Claude Sonnet 4.5 và các mô hình mở (DeepSeek, Qwen3 Coder…).",
        tags: ["IDE", "Lập trình theo đặc tả", "Agent"],
        pricing: "freemium",
      },
      {
        slug: "opencode",
        name: "opencode",
        developer: "Cộng đồng mã nguồn mở",
        url: "https://opencode.ai",
        description:
          "Tác tử lập trình mã nguồn mở chạy trong terminal, kết nối được nhiều nhà cung cấp AI hoặc mô hình chạy ngay trên máy (Ollama).",
        freeTier: "Miễn phí; có mô hình Zen miễn phí trong thời gian giới hạn hoặc dùng mô hình chạy cục bộ.",
        tags: ["Mã nguồn mở", "Terminal", "Mô hình cục bộ"],
        pricing: "open-source",
      },
      {
        slug: "arena",
        name: "Arena",
        developer: "Arena (LMArena)",
        url: "https://arena.ai",
        description:
          "Trò chuyện và so sánh trực tiếp câu trả lời của các mô hình AI hàng đầu — tiện để thử xem mô hình nào viết code, dựng web tốt nhất.",
        freeTier: "Miễn phí, mở trình duyệt là dùng được ngay.",
        tags: ["So sánh mô hình", "Nhiều mô hình", "Tạo web"],
        pricing: "free",
        noSignup: true,
      },
    ],
  },
  {
    id: "image",
    anchor: "ai-tao-hinh-anh",
    order: 3,
    title: "AI tạo hình ảnh",
    summary: "Tạo ảnh minh họa, poster, logo hay chỉnh sửa ảnh chỉ bằng lời mô tả.",
    description:
      "Tạo ảnh minh họa, ảnh sản phẩm, poster, logo hoặc chỉnh sửa ảnh có sẵn chỉ bằng lời mô tả — từ phong cách chân thực, điện ảnh đến hoạt hình, vector.",
    update:
      "Nano Banana 2 (Gemini) và ChatGPT Images 2.6 đều đã dùng được ở gói miễn phí; Bing Image Creator vẫn là nơi cho nhiều lượt tạo ảnh miễn phí nhất (15 lượt nhanh mỗi ngày).",
    tools: [
      {
        slug: "google-gemini",
        name: "Google Gemini (Nano Banana 2)",
        developer: "Google",
        url: "https://gemini.google.com",
        description:
          "Tạo và chỉnh sửa ảnh bằng lời nói tiếng Việt với Nano Banana 2: đổi phông nền, ghép ảnh, giữ khuôn mặt nhân vật nhất quán.",
        freeTier: "Hạn mức làm mới mỗi 5 giờ, có giới hạn theo tuần; ảnh tải về độ phân giải 1K.",
        note: "Ảnh ở gói miễn phí có hình mờ nhìn thấy được và dấu SynthID ẩn.",
        tags: ["Chỉnh sửa ảnh", "Giữ nhân vật", "Ra lệnh tiếng Việt"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "chatgpt-images",
        name: "ChatGPT Images",
        developer: "OpenAI",
        url: "https://chatgpt.com",
        description:
          "ChatGPT Images 2.6 hiểu câu lệnh rất tốt, viết chữ trong ảnh chuẩn, sửa từng vùng chọn, tạo nền trong suốt và chỉnh ảnh qua nhiều lượt chat.",
        freeTier: "Có trong gói Free với giới hạn riêng cho việc tạo ảnh (không công bố số lượng).",
        tags: ["Hiểu câu lệnh tốt", "Sửa vùng chọn", "Nền trong suốt"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "bing-image-creator",
        name: "Bing Image Creator",
        developer: "Microsoft",
        url: "https://www.bing.com/images/create",
        description:
          "Trình tạo ảnh miễn phí nhiều lượt nhất hiện nay, dùng các mô hình MAI-Image của Microsoft; tải ảnh lên để chỉnh sửa.",
        freeTier: "15 lượt nhanh mỗi ngày, sau đó tạo tiếp ở tốc độ thường tới 200 lượt mỗi 24 giờ.",
        note: "Cần tài khoản Microsoft cá nhân (không dùng tài khoản công ty, trường học).",
        tags: ["Nhiều lượt nhất", "Chỉnh sửa ảnh", "Microsoft"],
        pricing: "freemium",
        featured: true,
      },
      {
        slug: "perchance",
        name: "Perchance AI",
        developer: "Perchance",
        url: "https://perchance.org/ai-text-to-image-generator",
        description:
          "Tạo ảnh ngay trên trình duyệt: không cần đăng ký, không giới hạn số lượng, không hình mờ — trang duy trì bằng quảng cáo.",
        freeTier: "Miễn phí hoàn toàn, không giới hạn số ảnh.",
        tags: ["Không giới hạn", "Không hình mờ", "Nhanh gọn"],
        pricing: "free",
        noSignup: true,
      },
      {
        slug: "leonardo-ai",
        name: "Leonardo.Ai",
        developer: "Canva",
        url: "https://leonardo.ai",
        description:
          "Kho mô hình và công cụ phong phú: canvas vẽ thêm hoặc xóa chi tiết, xóa nền, giữ nhân vật qua nhiều ảnh, hàng chục phong cách nghệ thuật.",
        freeTier: "150 token nhanh mỗi ngày (làm mới sau 24 giờ).",
        note: "Ảnh miễn phí được phép dùng thương mại nhưng mặc định hiển thị công khai.",
        tags: ["Nhiều phong cách", "Giữ nhân vật", "Dùng thương mại"],
        pricing: "freemium",
      },
      {
        slug: "ideogram",
        name: "Ideogram",
        developer: "Ideogram",
        url: "https://ideogram.ai",
        description:
          "Chuyên ảnh có chữ rõ nét: poster, logo, thiệp, ảnh bìa — viết chữ đúng chính tả ngay trong ảnh tốt hơn hầu hết đối thủ.",
        freeTier: "Điểm miễn phí hằng tuần (làm mới mỗi thứ Bảy) khi đăng nhập bằng Google hoặc Apple.",
        note: "Ảnh tạo ở gói miễn phí hiển thị công khai.",
        tags: ["Chữ trong ảnh", "Poster và logo", "Thiết kế"],
        pricing: "freemium",
      },
      {
        slug: "adobe-firefly",
        name: "Adobe Firefly",
        developer: "Adobe",
        url: "https://firefly.adobe.com",
        description:
          "Mô hình Firefly được huấn luyện trên nội dung có bản quyền nên an toàn khi dùng thương mại; kèm mô hình đối tác và tạo được cả video, âm thanh.",
        freeTier: "Lượt tạo miễn phí mỗi ngày (Adobe không công bố số lượng cụ thể).",
        tags: ["An toàn bản quyền", "Ảnh và video", "Adobe"],
        pricing: "freemium",
      },
      {
        slug: "canva",
        name: "Canva AI (Magic Media)",
        developer: "Canva",
        url: "https://www.canva.com/ai-image-generator/",
        description:
          "Tạo ảnh AI ngay trong Canva rồi đưa thẳng vào bài đăng, slide, poster với hàng nghìn mẫu thiết kế có sẵn.",
        freeTier: "Hạn mức AI hằng tháng có giới hạn cho tài khoản miễn phí.",
        tags: ["Thiết kế", "Mạng xã hội", "Mẫu có sẵn"],
        pricing: "freemium",
      },
      {
        slug: "recraft",
        name: "Recraft",
        developer: "Recraft",
        url: "https://www.recraft.ai",
        description:
          "Mạnh nhất về ảnh vector (SVG), icon, logo và bộ nhận diện thương hiệu; đồng bộ màu sắc, phong cách cho cả bộ ảnh.",
        freeTier: "Có gói miễn phí với điểm tạo ảnh định kỳ.",
        note: "Ảnh ở gói miễn phí công khai, thuộc quyền Recraft và không được dùng thương mại.",
        tags: ["Vector SVG", "Icon và logo", "Thương hiệu"],
        pricing: "freemium",
      },
      {
        slug: "grok-imagine",
        name: "Grok Imagine",
        developer: "SpaceX AI",
        url: "https://grok.com/imagine",
        description: "Tạo ảnh nhanh với nhiều phong cách ngay trong Grok, dùng tiện trên cả web và điện thoại.",
        freeTier: "Tài khoản miễn phí tạo được số lượng ảnh giới hạn; tạo video cần gói Premium.",
        tags: ["Tạo ảnh nhanh", "Ứng dụng di động"],
        pricing: "freemium",
      },
      {
        slug: "nightcafe",
        name: "NightCafe",
        developer: "NightCafe Studio",
        url: "https://creator.nightcafe.studio",
        description:
          "Cộng đồng sáng tạo ảnh AI với nhiều mô hình (FLUX, SDXL…), có thử thách hằng ngày và thưởng thêm điểm khi tham gia.",
        freeTier: "5 điểm miễn phí mỗi ngày.",
        tags: ["Cộng đồng", "Nhiều mô hình", "Thử thách hằng ngày"],
        pricing: "freemium",
      },
      {
        slug: "hugging-face-spaces",
        name: "Hugging Face Spaces",
        developer: "Hugging Face",
        url: "https://huggingface.co/spaces",
        description:
          "Kho bản demo miễn phí của các mô hình mở như FLUX, Stable Diffusion 3.5, Qwen-Image; nhiều bản dùng ngay không cần tài khoản.",
        freeTier: "Miễn phí (có thể phải xếp hàng khi đông) hoặc tải mô hình về chạy trên máy.",
        tags: ["Mã nguồn mở", "FLUX", "Stable Diffusion"],
        pricing: "open-source",
        noSignup: true,
      },
    ],
  },
];

// ── Mục 4: AI tạo nhạc ─────────────────────────────────────────────

CATEGORIES.push({
  id: "music",
  anchor: "ai-tao-nhac",
  order: 4,
  title: "Tạo nhạc, công cụ AI",
  summary: "Sáng tác nhạc, beat, hiệu ứng âm thanh và giọng hát chỉ bằng mô tả hoặc lời bài hát.",
  description:
    "Mô tả phong cách, cảm xúc hoặc dán lời bài hát — AI sẽ soạn nhạc, phối khí, tạo beat và cả giọng hát. Phù hợp làm nhạc nền video, podcast, game hoặc thử nghiệm sáng tác.",
  update:
    "Các nền tảng nhạc AI thường giới hạn lượt tạo mỗi ngày và yêu cầu tài khoản; hãy đọc kỹ quyền sử dụng thương mại trước khi dùng cho video quảng cáo hoặc sản phẩm bán ra.",
  tools: [
    {
      slug: "suno",
      name: "Suno",
      developer: "Suno",
      url: "https://suno.com",
      description:
        "Tạo bài hát hoàn chỉnh (nhạc, lời, giọng hát) chỉ từ một câu mô tả, hỗ trợ tiếng Việt và nhiều phong cách từ pop, rap đến lo-fi.",
      freeTier: "Gói miễn phí có số credit tạo nhạc mỗi ngày; mỗi credit thường cho một bài.",
      note: "Bài hát miễn phí chỉ dùng phi thương mại; muốn dùng thương mại cần gói trả phí.",
      tags: ["Tạo bài hát", "Có giọng hát", "Tiếng Việt"],
      pricing: "freemium",
      featured: true,
    },
    {
      slug: "udio",
      name: "Udio",
      developer: "Udio",
      url: "https://www.udio.com",
      description:
        "Sáng tác nhạc AI chất lượng cao, tách nhạc cụ, kéo dài đoạn nhạc và tạo nhiều bản phối khác nhau.",
      freeTier: "Dùng thử miễn phí với số lượt tạo hằng tháng và giới hạn thời lượng mỗi bài.",
      note: "Bản miễn phí thường yêu cầu ghi nguồn Udio khi đăng công khai.",
      tags: ["Tạo nhạc", "Tách nhạc cụ", "Chất lượng cao"],
      pricing: "freemium",
      featured: true,
    },
    {
      slug: "stable-audio",
      name: "Stable Audio",
      developer: "Stability AI",
      url: "https://stableaudio.com",
      description:
        "Tạo nhạc nền và hiệu ứng âm thanh theo độ dài mong muốn — rất hợp làm âm nền cho video, game, podcast.",
      freeTier: "Có gói miễn phí với số lượt tạo giới hạn mỗi tháng.",
      note: "Hãy kiểm tra giấy phép của gói miễn phí nếu định dùng cho sản phẩm bán ra.",
      tags: ["Nhạc nền", "Hiệu ứng âm thanh", "Theo độ dài"],
      pricing: "freemium",
    },
    {
      slug: "riffusion",
      name: "Riffusion",
      developer: "Riffusion",
      url: "https://www.riffusion.com",
      description:
        "Tạo beat và nhạc AI theo mô tả, thay đổi phong cách và tách stem để đưa vào phần mềm dựng âm thanh.",
      freeTier: "Miễn phí trong giới hạn lượt tạo hằng ngày.",
      tags: ["Beat", "Stem", "Thử nghiệm"],
      pricing: "freemium",
    },
    {
      slug: "mubert",
      name: "Mubert",
      developer: "Mubert",
      url: "https://mubert.com",
      description:
        "Tạo nhạc nền liên tục theo chủ đề, cảm xúc và thời lượng, dùng cho livestream, video dài hoặc ứng dụng.",
      freeTier: "Có gói miễn phí dùng cho mục đích cá nhân, kèm thư viện nhạc mẫu.",
      note: "Bản miễn phí có thể yêu cầu ghi nguồn; dùng thương mại cần giấy phép trả phí.",
      tags: ["Nhạc nền dài", "Livestream", "Theo chủ đề"],
      pricing: "freemium",
    },
    {
      slug: "elevenlabs-music",
      name: "ElevenLabs Music",
      developer: "ElevenLabs",
      url: "https://elevenlabs.io/music",
      description:
        "Tạo nhạc và giọng hát AI cùng nền tảng lồng tiếng, chuyển văn bản thành giọng nói cho video và podcast.",
      freeTier: "Gói miễn phí có số ký tự/lượt tạo giới hạn mỗi tháng.",
      tags: ["Giọng hát AI", "Lồng tiếng", "Podcast"],
      pricing: "freemium",
    },
    {
      slug: "audiocraft-musicgen",
      name: "AudioCraft (MusicGen)",
      developer: "Meta",
      url: "https://github.com/facebookresearch/audiocraft",
      description:
        "Mô hình nhạc mã nguồn mở của Meta: tải về chạy trên máy, tự do thử nghiệm, không giới hạn số lần tạo.",
      freeTier: "Miễn phí hoàn toàn; cần GPU và kiến thức kỹ thuật để tự cài đặt.",
      tags: ["Mã nguồn mở", "Chạy trên máy", "Không giới hạn"],
      pricing: "open-source",
      noSignup: true,
    },
  ],
});

// Ưu điểm / nhược điểm chi tiết cho 12 công cụ AI tạo video (hiển thị trên thẻ công cụ).
const VIDEO_PROFILES: Record<string, { pros: string[]; cons: string[] }> = {
  "google-flow": {
    pros: ["Miễn phí 50 credit mỗi ngày", "Clip có âm thanh, lời thoại", "Chất lượng Veo 3.1 rất tốt"],
    cons: ["Giờ cao điểm có thể bị chặn", "Video ở Việt Nam có hình mờ", "Clip chỉ 4–10 giây"],
  },
  dreamina: {
    pros: ["Nhiều điểm miễn phí mỗi ngày", "Có Seedance 2.0 mạnh về chuyển động", "Tích hợp hệ sinh thái CapCut"],
    cons: ["Tải về có hình mờ", "Hạn chế dùng thương mại", "Hạn mức khác nhau theo khu vực"],
  },
  "meta-ai-vibes": {
    pros: ["Không cần thẻ, dùng ngay trong ứng dụng Meta", "Remix và thêm nhạc nhanh", "Chia sẻ thẳng lên Instagram, Facebook"],
    cons: ["Không công bố hạn mức cụ thể", "Chất lượng thay đổi theo khu vực", "Phụ thuộc tài khoản mạng xã hội"],
  },
  "kling-ai": {
    pros: ["Chuyển động và góc máy điện ảnh", "Giữ nhân vật nhất quán", "Nhiều mẫu đẹp cho mạng xã hội"],
    cons: ["Không có credit miễn phí cố định hằng tháng", "Tối đa 720p kèm hình mờ", "Không dùng thương mại"],
  },
  pixverse: {
    pros: ["Nhiều hiệu ứng viral có sẵn", "Tạo video từ ảnh hoặc văn bản", "30 credit miễn phí mỗi ngày"],
    cons: ["Chỉ tối đa 540p ở gói miễn phí", "Có hình mờ", "Điểm mỗi clip khá cao"],
  },
  "krea-ai": {
    pros: ["Gom nhiều mô hình hàng đầu", "Không gắn hình mờ", "Có công cụ tăng độ phân giải"],
    cons: ["Giới hạn 100 đơn vị mỗi ngày", "Không rõ số clip mỗi ngày", "Dùng thương mại cần trả phí"],
  },
  "hailuo-ai": {
    pros: ["Biểu cảm nhân vật rất tự nhiên", "Tạo ảnh thành video nhanh", "Clip dài tới 15 giây"],
    cons: ["Chỉ có credit dùng thử một lần", "Credit hết hạn sau vài ngày", "Video miễn phí có hình mờ"],
  },
  vidu: {
    pros: ["Giữ nhân vật qua nhiều ảnh tham chiếu", "Hợp làm hoạt hình kể chuyện", "Có thưởng điểm đăng nhập hằng ngày"],
    cons: ["Tối đa 720p", "Có hình mờ ở góc", "Không được dùng thương mại"],
  },
  runway: {
    pros: ["Bộ công cụ làm phim chuyên nghiệp", "Điều khiển góc máy, hiệu ứng mạnh", "Chất lượng cao"],
    cons: ["Chỉ 125 credit dùng một lần", "Không làm mới miễn phí", "Video có hình mờ"],
  },
  "luma-dream-machine": {
    pros: ["Chuyển động mượt, ánh sáng đẹp", "Kéo dài cảnh quay", "Có bản nháp tạo nhanh"],
    cons: ["Gói miễn phí chỉ ở chế độ nháp", "Có hình mờ", "Chỉ dùng cho dự án cá nhân"],
  },
  heygen: {
    pros: ["Người dẫn ảo đọc kịch bản", "Dịch và lồng tiếng nhiều ngôn ngữ", "Có tiếng Việt"],
    cons: ["Chỉ 3 video mỗi tháng", "Mỗi video tối đa 1 phút", "Có hình mờ HeyGen"],
  },
  "wan-video": {
    pros: ["Mã nguồn mở Apache 2.0", "Không giới hạn số lần tạo", "Không hình mờ, dữ liệu riêng tư"],
    cons: ["Cần GPU từ 24GB VRAM", "Phải tự cài đặt kỹ thuật", "Tốc độ phụ thuộc máy của bạn"],
  },
};

for (const category of CATEGORIES) {
  if (category.id !== "video") continue;
  for (const tool of category.tools) {
    const profile = VIDEO_PROFILES[tool.slug];
    if (profile) {
      tool.pros = profile.pros;
      tool.cons = profile.cons;
    }
  }
}

export const ALL_TOOLS: AiTool[] = CATEGORIES.flatMap((category) => category.tools);
export const TOOL_COUNT = ALL_TOOLS.length;
export const TOOL_SLUGS: ReadonlySet<string> = new Set(ALL_TOOLS.map((tool) => tool.slug));

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
