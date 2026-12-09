"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, KeyRound, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import { SITE } from "@/lib/site";
import { OwnerAvatar } from "@/components/directory/owner-avatar";

type Props = { configured: boolean; setupMessage?: string; googleConfigured?: boolean };

export function AdminLogin({ configured, setupMessage, googleConfigured = false }: Props) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Đăng nhập chưa thành công. Vui lòng thử lại.");
        return;
      }
      setPassword("");
      router.refresh();
    } catch {
      setError("Không kết nối được máy chủ. Hãy kiểm tra mạng và thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main data-site-theme="dark" className="grid min-h-dvh place-items-center bg-[#07070c] px-4 py-12 text-zinc-100">
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-1/2 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-linear-to-r from-violet-600/20 via-fuchsia-500/15 to-cyan-400/15 blur-3xl" />
      </div>
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#101015]/90 p-7 shadow-2xl shadow-violet-950/20 backdrop-blur-xl sm:p-9">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Về {SITE.name}
        </Link>
        <div className="flex items-center gap-3">
          <OwnerAvatar size={52} className="h-13 w-13 border border-white/10" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">Khu vực riêng</p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-white">Quản lý {SITE.name}</h1>
          </div>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-zinc-400">
          Đăng nhập để thêm, chỉnh sửa hoặc gỡ trang AI và mô hình AI trong danh mục.
        </p>

        {!configured ? (
          <div className="mt-6 rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden />
              <div>
                <h2 className="font-semibold text-amber-100">Cần cấu hình mật khẩu quản trị</h2>
                <p className="mt-2 text-sm leading-relaxed text-amber-100/70">
                  {setupMessage ?? "Đặt ADMIN_PASSWORD dài ít nhất 12 ký tự trong biến môi trường máy chủ rồi khởi động lại ứng dụng."}
                </p>
                <p className="mt-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2 font-mono text-xs text-zinc-300">
                  ADMIN_PASSWORD=mat-khau-rieng-cua-ban
                </p>
                <p className="mt-2 text-xs text-zinc-500">
                  Không dùng ví dụ này làm mật khẩu thật; hãy tạo một chuỗi riêng và không chia sẻ công khai.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-zinc-200">Mật khẩu quản trị</span>
              <span className="relative block">
                <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
                <input
                  type={visible ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  autoFocus
                  required
                  maxLength={256}
                  className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-10 pr-12 text-base text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/15"
                  placeholder="Nhập mật khẩu đã cấu hình"
                />
                <button
                  type="button"
                  onClick={() => setVisible((value) => !value)}
                  aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </span>
            </label>
            {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">{error}</p>}
            <button
              type="submit"
              disabled={loading || !password}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {loading ? "Đang xác thực…" : "Đăng nhập quản trị"}
            </button>
            <p className="text-center text-xs text-zinc-500">Phiên đăng nhập riêng tư · tự hết hạn sau 12 giờ</p>
          </form>
        )}
        <p className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-zinc-400">
          Khách có thể đăng nhập bằng Google từ trang chủ.{" "}
          {googleConfigured
            ? "Đăng nhập Google đã được bật."
            : "Đăng nhập Google sẽ bật sau khi cấu hình GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET."}
        </p>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-zinc-600">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Chỉ chủ sở hữu {SITE.owner.name} mới được chỉnh sửa dữ liệu.
        </p>
      </div>
    </main>
  );
}
