"use client";

import { useState, type FormEvent } from "react";
import { CircleCheck, LoaderCircle, Send } from "lucide-react";
import { SITE } from "@/lib/site";

const CATEGORY_OPTIONS = [
  { value: "video", label: "AI tạo video" },
  { value: "code", label: "AI tạo code" },
  { value: "image", label: "AI tạo hình ảnh" },
  { value: "other", label: "Khác" },
];

type Status =
  | { type: "idle" }
  | { type: "submitting" }
  | { type: "success" }
  | { type: "error"; message: string };

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-base text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-cyan-400/60 focus:ring-4 focus:ring-cyan-500/15 md:text-sm";

export function SuggestForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const submitting = status.type === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? "").trim();

    if (value("name").length < 2) {
      setStatus({ type: "error", message: "Vui lòng nhập tên công cụ (ít nhất 2 ký tự)." });
      return;
    }
    if (!value("url")) {
      setStatus({ type: "error", message: "Vui lòng nhập đường dẫn của trang." });
      return;
    }

    setStatus({ type: "submitting" });
    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: value("name"),
          url: value("url"),
          category: value("category"),
          note: value("note"),
          website: value("website"),
        }),
      });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setStatus({ type: "error", message: body?.error ?? "Không gửi được đề xuất. Vui lòng thử lại." });
        return;
      }
      form.reset();
      setStatus({ type: "success" });
    } catch {
      setStatus({ type: "error", message: "Không kết nối được máy chủ. Hãy kiểm tra mạng và thử lại." });
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ten-cong-cu" className="mb-1.5 block text-sm font-medium text-zinc-200">
            Tên công cụ <span className="text-rose-400">*</span>
          </label>
          <input id="ten-cong-cu" name="name" maxLength={80} placeholder="Ví dụ: Vidu" className={inputClass} />
        </div>
        <div>
          <label htmlFor="danh-muc" className="mb-1.5 block text-sm font-medium text-zinc-200">
            Danh mục
          </label>
          <select id="danh-muc" name="category" defaultValue="video" className={inputClass}>
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value} className="bg-zinc-900">
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="duong-dan" className="mb-1.5 block text-sm font-medium text-zinc-200">
          Đường dẫn trang <span className="text-rose-400">*</span>
        </label>
        <input
          id="duong-dan"
          name="url"
          inputMode="url"
          autoComplete="url"
          maxLength={300}
          placeholder="https://…"
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="ghi-chu" className="mb-1.5 block text-sm font-medium text-zinc-200">
          Ghi chú <span className="font-normal text-zinc-500">(không bắt buộc)</span>
        </label>
        <textarea
          id="ghi-chu"
          name="note"
          rows={3}
          maxLength={500}
          placeholder="Gói miễn phí gồm những gì, vì sao bạn thấy hay…"
          className={`${inputClass} resize-y`}
        />
      </div>

      {/* Trường bẫy chống spam — người dùng thật không nhìn thấy */}
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {status.type === "error" && (
        <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-200">
          {status.message}
        </p>
      )}
      {status.type === "success" && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-200"
        >
          <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          Cảm ơn bạn! {SITE.owner.name} đã nhận được đề xuất và sẽ xem xét sớm.
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-cyan-400 to-violet-500 px-5 py-3 font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {submitting ? (
          <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Send className="h-4 w-4" aria-hidden />
        )}
        {submitting ? "Đang gửi…" : "Gửi đề xuất"}
      </button>
    </form>
  );
}
