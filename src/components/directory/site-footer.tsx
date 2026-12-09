import { ArrowUp, Settings2, Sparkles } from "lucide-react";
import { SITE } from "@/lib/site";
import type { SiteContent } from "@/lib/site-settings";
import { OwnerAvatar } from "./owner-avatar";

const FOOTER_LINKS = [
  { href: "/#ai-tao-video", label: "AI tạo video" },
  { href: "/#ai-tao-code", label: "AI tạo code" },
  { href: "/#ai-tao-hinh-anh", label: "AI tạo hình ảnh" },
  { href: "/models", label: "Mô hình AI" },
  { href: "/#meo-hay", label: "Mẹo hay" },
  { href: "/#chu-so-huu", label: "Chủ sở hữu" },
  { href: "/#de-xuat", label: "Đề xuất công cụ" },
  { href: "/admin", label: "Quản lý danh mục" },
];

export function SiteFooter({ content }: { content?: Pick<SiteContent, "siteName" | "tagline" | "ownerName" | "avatarUrl"> }) {
  const siteName = content?.siteName ?? SITE.name;
  const tagline = content?.tagline ?? SITE.tagline;
  const ownerName = content?.ownerName ?? SITE.owner.name;
  return (
    <footer className="relative border-t border-white/[0.06] bg-black/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-md">
            <a href="/" className="inline-flex items-center gap-2.5 font-extrabold tracking-tight text-white">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-violet-500 via-fuchsia-500 to-cyan-400">
                <Sparkles className="h-5 w-5" aria-hidden />
              </span>
              {siteName}
            </a>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400">
              {tagline}. Tuyển chọn và cập nhật thủ công, ưu tiên những công cụ dùng tốt cho người Việt.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <OwnerAvatar size={44} name={ownerName} src={content?.avatarUrl} className="h-11 w-11 ring-2 ring-white/10" />
              <div>
                <p className="text-xs text-zinc-500">{SITE.owner.role}</p>
                <p className="font-semibold text-white">{ownerName}</p>
              </div>
            </div>
          </div>

          <nav aria-label="Liên kết AiNawyin">
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-zinc-500 uppercase">Liên kết</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="inline-flex items-center gap-1.5 text-zinc-400 transition hover:text-white">
                    {link.href === "/admin" && <Settings2 className="h-3.5 w-3.5" aria-hidden />}
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 border-t border-white/[0.06] pt-6 text-xs leading-relaxed text-zinc-500">
          <p>
            Thông tin hạn mức được tổng hợp từ trang chính thức của từng dịch vụ và các bài đánh giá uy tín, cập nhật lần
            cuối {SITE.updatedLabel}. Chính sách miễn phí có thể thay đổi bất cứ lúc nào — vui lòng kiểm tra lại trên
            trang gốc trước khi sử dụng. Tên và biểu tượng thuộc về chủ sở hữu tương ứng; {siteName} không liên kết
            với các công ty được liệt kê.
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {SITE.year} {siteName}. Chủ sở hữu:{" "}
              <span className="font-semibold text-zinc-300">{ownerName}</span>.
            </p>
            <a href="/" className="inline-flex items-center gap-1 transition hover:text-zinc-300">
              Lên đầu trang
              <ArrowUp className="h-3 w-3" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
