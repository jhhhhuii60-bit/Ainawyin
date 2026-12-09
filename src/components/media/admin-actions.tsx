"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Check, LoaderCircle, Pencil, Trash2 } from "lucide-react";
import type { MediaItem } from "@/lib/media";

async function send(id: string, method: "PATCH" | "DELETE", body?: object) {
  const response = await fetch(`/api/media/${id}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(data.error ?? "Thao tác thất bại.");
  }
}

/** Đổi tên + xóa (cho mục đã đăng), hoặc đặt tên + duyệt/từ chối (cho mục chờ duyệt). */
export function AdminActions({ item }: { item: MediaItem }) {
  const router = useRouter();
  const [editing, setEditing] = useState(item.status === "pending");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = item.status === "pending";
  const label = item.kind === "image" ? "ảnh" : "video";

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Thao tác thất bại.");
    } finally {
      setBusy(false);
    }
  }

  function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = String(new FormData(event.currentTarget).get("title") ?? "");
    run(async () => {
      await send(item.id, "PATCH", pending ? { title, approve: true } : { title });
      setEditing(false);
    });
  }

  function onDelete() {
    const question = pending ? `Từ chối và xóa ${label} này?` : `Xóa vĩnh viễn ${label} "${item.title || "chưa đặt tên"}"?`;
    if (!window.confirm(question)) return;
    run(() => send(item.id, "DELETE"));
  }

  return (
    <div className="flex flex-col gap-2">
      {editing ? (
        <form onSubmit={onSave} className="flex gap-2">
          <label className="sr-only" htmlFor={`title-${item.id}`}>
            Tên {label}
          </label>
          <input
            id={`title-${item.id}`}
            name="title"
            defaultValue={item.title}
            maxLength={200}
            placeholder={`Đặt tên ${label}`}
            className="min-w-0 flex-1 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-violet-400/60"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500/90 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-60"
          >
            {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Check className="h-3.5 w-3.5" aria-hidden />}
            {pending ? "Duyệt" : "Lưu"}
          </button>
        </form>
      ) : null}
      <div className="flex flex-wrap gap-1.5">
        {!pending && !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden />
            Đổi tên
          </button>
        )}
        <button
          type="button"
          onClick={onDelete}
          disabled={busy}
          className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 px-2.5 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-60"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden />
          {pending ? "Từ chối" : "Xóa"}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
