"use client";

import { useState } from "react";
import { LoaderCircle, LogOut } from "lucide-react";

type Props = {
  user: { name: string; email: string; avatarUrl: string | null } | null;
  enabled: boolean;
};

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden focusable="false">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.8c2.3-2.1 3.7-5.2 3.7-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.8-2.9l-3.8-3c-1 .7-2.3 1.2-4 1.2a7 7 0 0 1-6.6-4.8H1.5v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.4 14.5a7.2 7.2 0 0 1 0-4.6V6.8H1.5a12 12 0 0 0 0 10.8l3.9-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.3-3.3A12 12 0 0 0 1.5 6.8l3.9 3.1A7 7 0 0 1 12 4.8Z" />
    </svg>
  );
}

/** Nút "Đăng nhập với Google"; khi chưa cấu hình OAuth thì báo rõ thay vì lỗi. */
export function GoogleAuthButton({ user, enabled }: Props) {
  const [loading, setLoading] = useState(false);

  if (user) {
    return (
      <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] p-1 pr-2">
        {user.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" width={26} height={26} referrerPolicy="no-referrer" className="h-[26px] w-[26px] rounded-full" />
        ) : (
          <span className="grid h-[26px] w-[26px] place-items-center rounded-full bg-violet-500 text-xs font-bold text-white">
            {user.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="hidden max-w-24 truncate text-xs font-semibold text-zinc-200 sm:inline">{user.name}</span>
        <button
          type="button"
          onClick={async () => {
            setLoading(true);
            await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
            window.location.reload();
          }}
          disabled={loading}
          aria-label="Đăng xuất tài khoản Google"
          title="Đăng xuất"
          className="grid h-6 w-6 place-items-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          {loading ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <LogOut className="h-3.5 w-3.5" />}
        </button>
      </div>
    );
  }

  if (!enabled) {
    return (
      <button
        type="button"
        disabled
        title="Cần cấu hình GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET để bật đăng nhập Google"
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-sm text-zinc-500"
      >
        <GoogleMark />
        <span className="hidden sm:inline">Đăng nhập Google</span>
      </button>
    );
  }

  return (
    <a
      href="/api/auth/google/start"
      className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white px-3 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
    >
      <GoogleMark />
      <span className="hidden sm:inline">Đăng nhập Google</span>
      <span className="sr-only sm:hidden">Đăng nhập bằng Google</span>
    </a>
  );
}
