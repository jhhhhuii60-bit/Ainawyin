import { Settings2 } from "lucide-react";
import { AccountMenu } from "@/components/auth/account-menu";
import { UpdateNotice } from "@/components/update-notice";
import { getSiteContent } from "@/lib/site-settings";
import { getCurrentUser, googleOAuthConfigured } from "@/lib/user-auth";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { InstallButton } from "./install-button";
import { OwnerAvatar } from "./owner-avatar";

const NAV_ITEMS = [
  { href: "/#ai-tao-video", label: "Tạo video" },
  { href: "/#ai-tao-code", label: "Tạo code" },
  { href: "/#ai-tao-hinh-anh", label: "Tạo hình ảnh" },
  { href: "/#ai-tao-nhac", label: "Tạo nhạc" },
  { href: "/models", label: "Mô hình AI" },
  { href: "/#meo-hay", label: "Mẹo hay" },
];

const GALLERY_ITEMS = [
  { href: "/thu-vien-anh", label: "Thư viện ảnh" },
  { href: "/thu-vien-video", label: "Thư viện video" },
];

export async function SiteHeader() {
  const [content, user] = await Promise.all([getSiteContent(), getCurrentUser()]);
  const googleEnabled = googleOAuthConfigured();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07070c]/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <a href="/" className="flex shrink-0 items-center gap-2.5 font-extrabold tracking-tight text-white">
          <OwnerAvatar
            size={36}
            decorative
            src={content.avatarUrl}
            className="h-9 w-9 object-cover ring-2 ring-fuchsia-400/50 shadow-lg shadow-fuchsia-500/20"
          />
          <span className="text-base sm:text-[17px]">{content.siteName}</span>
        </a>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-0.5 xl:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-2 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.06] hover:text-white"
            >
              {item.label}
            </a>
          ))}
          {GALLERY_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-2.5 py-2 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/10 hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <InstallButton />
          {!user && googleEnabled && <GoogleAuthButton user={user} enabled={googleEnabled} />}
          <AccountMenu user={user ? { name: user.name, avatarUrl: user.avatarUrl ?? null } : null} />
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 py-2 text-sm font-semibold text-violet-200 transition hover:border-violet-300/40 hover:bg-violet-500/20 hover:text-white"
            aria-label="Mở trang quản trị"
            title="Quản trị AiNawyin"
          >
            <Settings2 className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Quản trị</span>
          </a>
          <a
            href="/#chu-so-huu"
            aria-label={`Chủ sở hữu trang web: ${content.ownerName}`}
            className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1 text-sm font-semibold text-white transition hover:border-white/25 min-[460px]:flex min-[460px]:pr-3"
          >
            <OwnerAvatar size={28} decorative className="h-7 w-7" />
            <span className="hidden min-[460px]:inline">{content.ownerName}</span>
          </a>
        </div>
      </div>
      <nav aria-label="Thư viện" className="flex gap-1 overflow-x-auto border-t border-white/[0.06] px-4 py-1.5 xl:hidden">
        {GALLERY_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="shrink-0 rounded-lg px-3 py-1.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/10 hover:text-white"
          >
            {item.label}
          </a>
        ))}
      </nav>
      <UpdateNotice loggedIn={Boolean(user)} />
    </header>
  );
}
