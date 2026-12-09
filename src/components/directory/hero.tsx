import { ArrowDown, ArrowRight } from "lucide-react";
import type { ToolCategory } from "@/data/ai-tools";
import { SITE } from "@/lib/site";
import { CATEGORY_THEMES } from "./category-theme";
import { OwnerAvatar } from "./owner-avatar";

export function Hero({
  categories,
  ownerName = SITE.owner.name,
}: {
  categories: ToolCategory[];
  ownerName?: string;
}) {
  const toolCount = categories.reduce((total, category) => total + category.tools.length, 0);
  return (
    <section id="top" className="relative mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 md:pt-24 md:pb-16">
      <div className="mx-auto max-w-5xl text-center">
        <a
          href="#chu-so-huu"
          className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] py-1 pr-4 pl-1 text-sm text-zinc-300 backdrop-blur transition hover:border-white/20 hover:bg-white/[0.07]"
        >
          <OwnerAvatar size={28} decorative className="h-7 w-7" />
          <span>
            Tuyển chọn bởi <b className="font-semibold text-white">{ownerName}</b>
          </span>
          <span className="hidden h-1 w-1 rounded-full bg-zinc-500 sm:block" aria-hidden />
          <span className="hidden text-zinc-400 sm:inline">Cập nhật {SITE.updatedLabel}</span>
        </a>

        <h1 className="mt-7 text-[clamp(2.25rem,5.6vw,4.25rem)] leading-[1.08] font-extrabold tracking-tight text-balance text-white">
          Tổng hợp các trang{" "}
          <span className="bg-linear-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">
            AI miễn phí
          </span>{" "}
          tốt nhất hiện nay
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-zinc-400">
          {toolCount} công cụ AI tạo video, tạo code, tạo hình ảnh và tạo nhạc có gói miễn phí — ghi rõ hạn mức,
          ưu/nhược điểm và những lưu ý quan trọng bằng tiếng Việt.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#danh-sach"
            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-zinc-900 shadow-lg shadow-white/10 transition hover:bg-zinc-200"
          >
            Khám phá ngay
            <ArrowDown className="h-4 w-4" aria-hidden />
          </a>
          <a
            href="#de-xuat"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3 font-semibold text-white transition hover:bg-white/[0.08]"
          >
            Đề xuất công cụ
            <ArrowRight className="h-4 w-4" aria-hidden />
          </a>
        </div>
        <p className="mt-4 text-sm text-zinc-500">
          Cần xem từng mô hình?{" "}
          <a href="/models" className="font-semibold text-violet-300 underline decoration-violet-300/30 underline-offset-4 transition hover:text-violet-200">
            Mở danh mục mô hình AI <ArrowRight className="inline h-3.5 w-3.5" aria-hidden />
          </a>
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {categories.map((category) => {
          const theme = CATEGORY_THEMES[category.id];
          const Icon = theme.icon;
          return (
            <a
              key={category.id}
              href={`#${category.anchor}`}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.05] hover:shadow-2xl ${theme.cardHover}`}
            >
              <div
                aria-hidden
                className={`pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-linear-to-br ${theme.gradient} opacity-20 blur-2xl transition group-hover:opacity-40`}
              />
              <div className="relative flex items-center justify-between">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-xl bg-linear-to-br ${theme.gradient} text-white shadow-lg ${theme.glow}`}
                >
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <span className="text-4xl font-extrabold text-white/10" aria-hidden>
                  0{category.order}
                </span>
              </div>
              <p className="relative mt-5 text-xl font-bold text-white">
                Phần {category.order}: {category.title}
              </p>
              <p className="relative mt-1.5 text-sm leading-relaxed text-zinc-400">{category.summary}</p>
              <p className={`relative mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${theme.text}`}>
                {category.tools.length} công cụ
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden />
              </p>
            </a>
          );
        })}
      </div>
    </section>
  );
}
