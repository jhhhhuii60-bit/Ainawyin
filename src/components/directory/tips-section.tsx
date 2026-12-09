import { CalendarClock, Lock, PenLine, ShieldCheck } from "lucide-react";

const TIPS = [
  {
    icon: CalendarClock,
    title: "Tận dụng điểm làm mới mỗi ngày",
    text: "Google Flow, Dreamina, PixVerse, Krea, Leonardo… đều tặng điểm hằng ngày và không cộng dồn. Xoay vòng vài công cụ để có nhiều lượt tạo hơn mà không tốn đồng nào.",
  },
  {
    icon: PenLine,
    title: "Viết câu lệnh càng chi tiết càng tốt",
    text: "Mô tả rõ chủ thể, bối cảnh, ánh sáng, góc máy và phong cách. Với video, thêm chuyển động và âm thanh; với code, nêu rõ ngôn ngữ, thư viện và kết quả mong muốn.",
  },
  {
    icon: ShieldCheck,
    title: "Kiểm tra quyền sử dụng",
    text: "Nhiều gói miễn phí gắn hình mờ hoặc cấm dùng thương mại (Kling, Vidu, Recraft…). Nếu dùng cho kinh doanh, hãy ưu tiên Adobe Firefly, Leonardo.Ai và luôn đọc kỹ điều khoản.",
  },
  {
    icon: Lock,
    title: "Bảo vệ dữ liệu cá nhân",
    text: "Đừng dán mật khẩu, khóa API hay dữ liệu khách hàng vào chatbot. Một số dịch vụ dùng nội dung miễn phí để huấn luyện — hãy tắt tùy chọn này trong phần cài đặt nếu có.",
  },
];

export function TipsSection() {
  return (
    <section id="meo-hay" aria-labelledby="meo-hay-tieu-de" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6">
      <div className="max-w-2xl">
        <p className="text-xs font-bold tracking-[0.25em] text-amber-300 uppercase">Mẹo hay</p>
        <h2 id="meo-hay-tieu-de" className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
          Dùng AI miễn phí sao cho hiệu quả?
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-400">
          Vài kinh nghiệm nhỏ giúp bạn tận dụng tối đa các gói miễn phí mà vẫn an toàn.
        </p>
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TIPS.map((tip, index) => {
          const Icon = tip.icon;
          return (
            <article key={tip.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-amber-300/10 text-amber-300">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="text-sm font-bold text-white/20" aria-hidden>
                  0{index + 1}
                </span>
              </div>
              <h3 className="mt-5 font-bold text-white">{tip.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{tip.text}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
