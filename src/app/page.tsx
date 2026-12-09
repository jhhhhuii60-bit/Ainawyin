import type { Viewport } from "next";
import { CircleCheck } from "lucide-react";
import { db } from "@/db";
import { toolStats } from "@/db/schema";
import type { ToolStatsMap } from "@/data/ai-tools";
import { Directory } from "@/components/directory/directory";
import { Hero } from "@/components/directory/hero";
import { OwnerSection } from "@/components/directory/owner-section";
import { getDirectoryCategories } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-settings";
import { SiteFooter } from "@/components/directory/site-footer";
import { SiteHeader } from "@/components/directory/site-header";
import { SuggestForm } from "@/components/directory/suggest-form";
import { TipsSection } from "@/components/directory/tips-section";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#07070c",
  colorScheme: "dark",
};

async function loadToolStats(): Promise<ToolStatsMap> {
  try {
    const rows = await db
      .select({ slug: toolStats.slug, likes: toolStats.likes, visits: toolStats.visits })
      .from(toolStats);
    return Object.fromEntries(rows.map((row) => [row.slug, { likes: row.likes, visits: row.visits }]));
  } catch (error) {
    console.error("Không tải được thống kê công cụ:", error);
    return {};
  }
}

export default async function HomePage() {
  const [stats, categories, content] = await Promise.all([
    loadToolStats(),
    getDirectoryCategories(),
    getSiteContent(),
  ]);
  const toolCount = categories.reduce((total, category) => total + category.tools.length, 0);

  return (
    <div data-site-theme="dark" className="relative min-h-dvh overflow-x-clip bg-[#07070c] text-zinc-100 antialiased">
      <BackgroundDecor />
      <SiteHeader />
      <main className="relative">
        <Hero categories={categories} ownerName={content.ownerName} />
        <Directory
          categories={categories}
          initialStats={stats}
          videoPros={content.videoPros}
          videoCons={content.videoCons}
        />
        <TipsSection />
        <OwnerSection toolCount={toolCount} ownerName={content.ownerName} siteName={content.siteName} avatarUrl={content.avatarUrl} />
        <SuggestSection />
      </main>
      <SiteFooter content={content} />
    </div>
  );
}

function BackgroundDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] overflow-hidden">
      <div className="absolute top-[-240px] left-1/2 h-[640px] w-[1100px] -translate-x-1/2 rounded-full bg-linear-to-r from-violet-600/25 via-fuchsia-500/20 to-cyan-400/20 blur-3xl" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]" />
    </div>
  );
}

function SuggestSection() {
  const points = [
    "Ưu tiên công cụ có gói miễn phí lâu dài, không chỉ dùng thử vài ngày",
    "Ghi rõ hạn mức miễn phí nếu bạn biết",
    "Không cần đăng ký hay để lại thông tin cá nhân",
  ];

  return (
    <section id="de-xuat" aria-labelledby="de-xuat-tieu-de" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-20 sm:px-6">
      <div className="grid gap-10 rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 md:grid-cols-[1fr_1.2fr] md:p-12">
        <div>
          <p className="text-xs font-bold tracking-[0.25em] text-cyan-300 uppercase">Góp ý</p>
          <h2 id="de-xuat-tieu-de" className="mt-2 text-3xl font-extrabold tracking-tight text-white md:text-4xl">
            Đề xuất trang AI miễn phí
          </h2>
          <p className="mt-4 leading-relaxed text-zinc-400">
            Bạn biết một công cụ AI miễn phí hay mà danh sách chưa có? Gửi cho {SITE.owner.name} — mỗi đề xuất đều được
            xem xét trước khi thêm vào trang.
          </p>
          <ul className="mt-6 space-y-3 text-sm text-zinc-300">
            {points.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <SuggestForm />
      </div>
    </section>
  );
}
