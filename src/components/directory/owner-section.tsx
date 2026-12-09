import { BadgeCheck, CalendarDays, LayoutGrid, Send, Sparkles } from "lucide-react";
import { SITE } from "@/lib/site";
import { OwnerAvatar } from "./owner-avatar";

export function OwnerSection({
  toolCount,
  ownerName = SITE.owner.name,
  siteName = SITE.name,
  avatarUrl,
}: {
  toolCount: number;
  ownerName?: string;
  siteName?: string;
  avatarUrl?: string;
}) {
  const highlights = [
    { icon: Sparkles, label: "Công cụ được tuyển chọn", value: String(toolCount) },
    { icon: LayoutGrid, label: "Danh mục: video, code, ảnh, nhạc", value: "4" },
    { icon: CalendarDays, label: "Cập nhật gần nhất", value: "12/2026" },
  ];

  return (
    <section
      id="chu-so-huu"
      aria-labelledby="chu-so-huu-tieu-de"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 md:py-20"
    >
      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-linear-to-br from-white/[0.08] via-white/[0.03] to-transparent p-8 md:p-12">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative grid items-center gap-10 md:grid-cols-[auto_1fr] md:gap-14">
          <div className="relative mx-auto">
            <div
              aria-hidden
              className="absolute -inset-4 rounded-full bg-linear-to-tr from-violet-500 via-fuchsia-500 to-cyan-400 opacity-40 blur-2xl"
            />
            <div className="relative rounded-full bg-linear-to-tr from-violet-500 via-fuchsia-500 to-cyan-400 p-[3px]">
              <div className="rounded-full bg-[#07070c] p-1.5">
                <OwnerAvatar size={208} src={avatarUrl} name={ownerName} className="h-40 w-40 md:h-52 md:w-52" />
              </div>
            </div>
            <span className="absolute right-2 bottom-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#07070c] px-2.5 py-1 text-xs font-semibold text-emerald-300 shadow-lg">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
              Chủ sở hữu
            </span>
          </div>

          <div className="text-center md:text-left">
            <p className="text-xs font-bold tracking-[0.25em] text-fuchsia-300 uppercase">{SITE.owner.role}</p>
            <h2
              id="chu-so-huu-tieu-de"
              className="mt-3 text-4xl font-extrabold tracking-tight text-white md:text-5xl"
            >
              {ownerName}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-zinc-300 md:mx-0">
              Xin chào, mình là <b className="text-white">{ownerName}</b> — người lập ra và trực tiếp tuyển chọn
              nội dung cho {siteName}. Mình tổng hợp những trang AI thật sự dùng được mà không tốn tiền, ghi rõ hạn
              mức miễn phí và các lưu ý quan trọng để bạn khỏi mất thời gian thử từng trang.
            </p>
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-zinc-400 md:mx-0">
              Danh sách được cập nhật thủ công mỗi khi các dịch vụ thay đổi chính sách. Nếu bạn biết trang AI miễn
              phí nào hay, đừng ngại gửi đề xuất cho mình nhé!
            </p>

            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-left">
                    <dt className="flex items-center gap-2 text-xs text-zinc-400">
                      <Icon className="h-4 w-4 shrink-0 text-fuchsia-300" aria-hidden />
                      {item.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold text-white">{item.value}</dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <a
                href="#de-xuat"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-zinc-900 transition hover:bg-zinc-200"
              >
                Gửi đề xuất cho {ownerName}
                <Send className="h-4 w-4" aria-hidden />
              </a>
              <a
                href="#danh-sach"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 font-semibold text-white transition hover:bg-white/[0.08]"
              >
                Xem danh sách AI
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
