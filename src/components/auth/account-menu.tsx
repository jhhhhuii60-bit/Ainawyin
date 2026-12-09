"use client";

import { useState } from "react";
import { LoaderCircle, LogIn, LogOut, UserPlus } from "lucide-react";

type Props = {
  user: { name: string; avatarUrl: string | null } | null;
};

/** Khi đã đăng nhập: hiện tên + nút đăng xuất. Khi chưa: nút Đăng nhập / Đăng ký. */
export function AccountMenu({ user }: Props) {
  const [loading, setLoading] = useState(false);

  if (user) {
    return (
      <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1 pr-2">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" width={26} height={26} referrerPolicy="no-referrer" className="h-[26px] w-[26px] rounded-full" />
        ) : (
          <span aria-hidden className="grid h-[26px] w-[26px] place-items-center rounded-full bg-violet-500 text-xs font-bold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="max-w-28 truncate text-xs font-semibold text-zinc-100">{user.name}</span>
        <button
          type="button"
          onClick={async () => {
            setLoading(true);
            await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
            window.location.reload();
          }}
          disabled={loading}
          aria-label="Đăng xuất"
          title="Đăng xuất"
          className="grid h-6 w-6 place-items-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <a
        href="/dang-nhap"
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-white/10 hover:text-white"
      >
        <LogIn className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">Đăng nhập</span>
        <span className="sr-only sm:hidden">Đăng nhập</span>
      </a>
      <a
        href="/dang-ky"
        className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-violet-500 to-fuchsia-500 px-2.5 py-2 text-sm font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:brightness-110"
      >
        <UserPlus className="h-4 w-4" aria-hidden />
        <span className="hidden sm:inline">Đăng ký</span>
        <span className="sr-only sm:hidden">Đăng ký</span>
      </a>
    </div>
  );
}
