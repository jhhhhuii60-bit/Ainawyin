"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { upload } from "@vercel/blob/client";
import { CloudUpload, LoaderCircle } from "lucide-react";
import type { MediaKind } from "@/lib/media";

type Props = { kind: MediaKind; isAdmin: boolean; loggedIn: boolean; returnPath: string };

const inputClass =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/30";

function safeFileName(name: string) {
  const cleaned = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^[._]+/, "");
  return (cleaned || "file").slice(-100);
}

export function UploadPanel({ kind, isAdmin, loggedIn, returnPath }: Props) {
  const router = useRouter();
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const label = kind === "image" ? "ảnh" : "video";

  if (!isAdmin && !loggedIn) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-zinc-300">
          Muốn gửi {label} cho thư viện? Đăng nhập để gửi — quản trị viên sẽ duyệt trước khi đăng.
        </p>
        <a
          href={`/dang-nhap?next=${encodeURIComponent(returnPath)}`}
          className="shrink-0 rounded-xl bg-linear-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white hover:brightness-110"
        >
          Đăng nhập để gửi
        </a>
      </div>
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const files = form.getAll("file").filter((value): value is File => value instanceof File && value.size > 0);
    if (files.length === 0) {
      setMessage({ type: "error", text: `Hãy chọn ít nhất một ${label}.` });
      return;
    }
    setMessage(null);
    setProgress(0);

    try {
      for (const [index, file] of files.entries()) {
        const blob = await upload(`media/${kind}/${safeFileName(file.name)}`, file, {
          access: "public",
          handleUploadUrl: "/api/media/upload",
          clientPayload: kind,
          multipart: true,
          onUploadProgress: ({ percentage }) => setProgress(Math.round((index * 100 + percentage) / files.length)),
        });
        const response = await fetch("/api/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            kind,
            url: blob.url,
            title: files.length > 1 ? `${form.get("title") || ""} ${index + 1}`.trim() : form.get("title"),
            note: form.get("note"),
          }),
        });
        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? "Không lưu được tệp.");
        }
      }
      formElement.reset();
      setMessage({
        type: "ok",
        text: isAdmin ? `Đã đăng ${files.length} ${label}.` : `Đã gửi ${files.length} ${label}. Vui lòng chờ quản trị viên phê duyệt.`,
      });
      router.refresh();
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Tải lên thất bại." });
    } finally {
      setProgress(null);
    }
  }

  const busy = progress !== null;

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <CloudUpload className="h-5 w-5 text-cyan-300" aria-hidden />
        <h2 className="text-base font-bold text-white">{isAdmin ? `Đăng ${label} mới` : `Gửi ${label} chờ duyệt`}</h2>
      </div>
      <p className="mt-1 text-sm leading-relaxed text-zinc-400">
        {isAdmin
          ? `Bạn đang là quản trị viên — ${label} sẽ được đăng ngay.`
          : `Không giới hạn dung lượng${kind === "video" ? " và thời lượng" : ""}. Quản trị viên sẽ đặt tên và duyệt.`}
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-medium text-zinc-300 md:col-span-2">
          Chọn {label}
          <input
            name="file"
            type="file"
            required
            multiple
            accept={kind === "image" ? "image/*" : "video/*"}
            disabled={busy}
            className="mt-1.5 block w-full cursor-pointer rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-3 text-sm text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-500/20 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-violet-100"
          />
        </label>
        {isAdmin && (
          <label className="block text-sm font-medium text-zinc-300">
            Tên {label}
            <input name="title" maxLength={200} disabled={busy} placeholder={`Tên hiển thị của ${label}`} className={inputClass} />
          </label>
        )}
        <label className={`block text-sm font-medium text-zinc-300 ${isAdmin ? "" : "md:col-span-2"}`}>
          Ghi chú (không bắt buộc)
          <input name="note" maxLength={500} disabled={busy} placeholder="Mô tả ngắn" className={inputClass} />
        </label>
      </div>

      {busy && (
        <div className="mt-4" role="status" aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-linear-to-r from-violet-500 to-cyan-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-zinc-400">Đang tải lên… {progress}%</p>
        </div>
      )}
      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`mt-4 rounded-lg border px-3 py-2 text-sm ${message.type === "ok" ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200" : "border-red-400/30 bg-red-500/10 text-red-200"}`}
        >
          {message.text}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="mt-4 inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white hover:brightness-110 disabled:opacity-60"
      >
        {busy && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />}
        {isAdmin ? "Đăng ngay" : "Gửi yêu cầu"}
      </button>
    </form>
  );
}
