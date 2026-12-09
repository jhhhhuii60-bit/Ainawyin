"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";

type Props = { mode: "register" | "login"; next: string };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/30";

export function AuthForm({ mode, next }: Props) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegister = mode === "register";

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    if (isRegister && form.get("password") !== form.get("confirm")) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }
    setLoading(true);
    const payload = isRegister
      ? { username: form.get("username"), email: form.get("email"), password: form.get("password") }
      : { identifier: form.get("identifier"), password: form.get("password") };
    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Có lỗi xảy ra, vui lòng thử lại.");
        setLoading(false);
        return;
      }
      window.location.href = next;
    } catch {
      setError("Không kết nối được máy chủ.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate={false}>
      {isRegister ? (
        <>
          <label className="block text-sm font-medium text-zinc-300">
            Tên đăng nhập
            <input name="username" required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_.]{3,30}" autoComplete="username" placeholder="vd: nawyin_fan" className={inputClass} />
          </label>
          <label className="block text-sm font-medium text-zinc-300">
            Email
            <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="ban@email.com" className={inputClass} />
          </label>
        </>
      ) : (
        <label className="block text-sm font-medium text-zinc-300">
          Tên đăng nhập hoặc email
          <input name="identifier" required maxLength={254} autoComplete="username" className={inputClass} />
        </label>
      )}
      <label className="block text-sm font-medium text-zinc-300">
        Mật khẩu
        <input name="password" type="password" required minLength={6} maxLength={200} autoComplete={isRegister ? "new-password" : "current-password"} className={inputClass} />
      </label>
      {isRegister && (
        <label className="block text-sm font-medium text-zinc-300">
          Nhập lại mật khẩu
          <input name="confirm" type="password" required minLength={6} maxLength={200} autoComplete="new-password" className={inputClass} />
        </label>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-500 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-fuchsia-500/20 transition hover:brightness-110 disabled:opacity-60"
      >
        {loading && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
        {isRegister ? "Tạo tài khoản" : "Đăng nhập"}
      </button>
    </form>
  );
}
