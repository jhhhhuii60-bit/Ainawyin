import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Settings2, Sparkles } from "lucide-react";
import { ModelsCatalog } from "@/components/directory/models-catalog";
import { OwnerAvatar } from "@/components/directory/owner-avatar";
import { SITE } from "@/lib/site";
import { getCatalogModels } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-settings";
import { getCurrentUser, googleOAuthConfigured } from "@/lib/user-auth";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Mô hình AI miễn phí · ${SITE.name}`,
  description: `Tổng hợp các mô hình AI dùng miễn phí: văn bản, lập trình, hình ảnh và video. Tuyển chọn bởi ${SITE.owner.name}.`,
};

export default async function ModelsPage() {
  const [models, content, user] = await Promise.all([
    getCatalogModels(),
    getSiteContent(),
    getCurrentUser(),
  ]);

  return (
    <main data-site-theme="dark" className="relative min-h-dvh overflow-x-clip bg-[#07070c] text-zinc-100 antialiased">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[540px] overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-linear-to-r from-violet-600/20 via-fuchsia-500/15 to-cyan-400/15 blur-3xl" />
      </div>
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07070c]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/10" aria-label="Quay lại AiNawyin">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-white">
            <Sparkles className="h-5 w-5 text-fuchsia-300" aria-hidden />
            {SITE.name}
          </Link>
          <span className="ml-auto flex items-center gap-2 text-sm text-zinc-400">
            <GoogleAuthButton user={user} enabled={googleOAuthConfigured()} />
            <OwnerAvatar size={28} name={content.ownerName} src={content.avatarUrl} decorative className="h-7 w-7" />
            <span className="hidden sm:inline">{content.ownerName}</span>
          </span>
          <Link href="/admin" aria-label="Quản lý danh mục" title="Quản lý danh mục" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/10">
            <Settings2 className="h-4 w-4" />
          </Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 md:pt-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-semibold text-violet-200">
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> Danh mục mô hình AI
        </div>
        <h1 className="mt-5 max-w-3xl text-[clamp(2.3rem,6vw,4rem)] leading-[1.08] font-extrabold tracking-tight text-white">
          Mô hình AI miễn phí
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
          Khám phá mô hình ngôn ngữ, lập trình, hình ảnh và video — xem thông tin gói miễn phí rồi mở trực tiếp trang sử dụng.
        </p>
        <p className="mt-3 text-sm text-zinc-500">
          Hạn mức thay đổi theo khu vực và tài khoản. Hãy kiểm tra điều khoản của nhà cung cấp trước khi sử dụng.
        </p>
      </section>

      <ModelsCatalog models={models} />

      <footer className="relative border-t border-white/[0.06] bg-black/30">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-7 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Link href="/" className="font-semibold text-zinc-300 hover:text-white">← Về AiNawyin</Link>
          <p>© {SITE.year} {content.siteName} · Chủ sở hữu: {content.ownerName}</p>
        </div>
      </footer>
    </main>
  );
}
