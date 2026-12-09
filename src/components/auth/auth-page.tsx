import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/user-auth";
import { getSiteContent } from "@/lib/site-settings";
import { OwnerAvatar } from "@/components/directory/owner-avatar";
import { AuthForm } from "./auth-form";

export function safeNext(value: string | string[] | undefined) {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export async function AuthPage({ mode, next }: { mode: "register" | "login"; next: string }) {
  const [user, content] = await Promise.all([getCurrentUser(), getSiteContent()]);
  if (user) redirect(next);
  const isRegister = mode === "register";
  const switchHref = `${isRegister ? "/dang-nhap" : "/dang-ky"}${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <main data-site-theme="dark" className="grid min-h-dvh place-items-center bg-[#07070c] px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.03] p-7 sm:p-9">
        <a href="/" className="flex items-center gap-3">
          <OwnerAvatar size={44} decorative src={content.avatarUrl} className="h-11 w-11 ring-2 ring-fuchsia-400/40" />
          <span className="text-lg font-extrabold text-white">{content.siteName}</span>
        </a>
        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-white text-balance">
          {isRegister ? "Đăng ký tài khoản" : "Đăng nhập"}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {isRegister
            ? "Tạo tài khoản để gửi ảnh, video và bình luận trong thư viện."
            : "Chào mừng bạn quay lại. Đăng nhập để gửi ảnh, video và bình luận."}
        </p>
        <div className="mt-6">
          <AuthForm mode={mode} next={next} />
        </div>
        <p className="mt-6 text-center text-sm text-zinc-400">
          {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
          <a href={switchHref} className="font-semibold text-fuchsia-300 hover:text-fuchsia-200">
            {isRegister ? "Đăng nhập" : "Đăng ký ngay"}
          </a>
        </p>
      </div>
    </main>
  );
}
