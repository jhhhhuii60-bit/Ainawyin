"use client";

import { useState } from "react";
import { Check, LoaderCircle, RefreshCw, Save } from "lucide-react";
import type { SiteContent } from "@/lib/site-settings";

const FIELD =
  "mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/10";
const TEXTAREA =
  "mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm leading-relaxed text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/10";

type Draft = {
  siteName: string;
  tagline: string;
  description: string;
  ownerName: string;
  avatarUrl: string;
  videoPros: string;
  videoCons: string;
};

function toDraft(content: SiteContent): Draft {
  return {
    siteName: content.siteName,
    tagline: content.tagline,
    description: content.description,
    ownerName: content.ownerName,
    avatarUrl: content.avatarUrl,
    videoPros: content.videoPros.join("\n"),
    videoCons: content.videoCons.join("\n"),
  };
}

export function SiteContentEditor({ initialContent }: { initialContent: SiteContent }) {
  const [draft, setDraft] = useState<Draft>(() => toDraft(initialContent));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          videoPros: draft.videoPros.split("\n").map((line) => line.trim()).filter(Boolean),
          videoCons: draft.videoCons.split("\n").map((line) => line.trim()).filter(Boolean),
        }),
      });
      const body = (await response.json().catch(() => null)) as { content?: SiteContent; error?: string } | null;
      if (!response.ok || !body?.content) throw new Error(body?.error ?? "Không lưu được nội dung trang.");
      setDraft(toDraft(body.content));
      setMessage({ text: "Đã lưu nội dung trang. Khách truy cập sẽ thấy thay đổi ngay.", ok: true });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Không lưu được nội dung trang.", ok: false });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void save();
      }}
      className="mt-5 space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-6"
    >
      <div>
        <h2 className="text-lg font-bold text-white">Nội dung trang</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Chỉnh tên trang, khẩu hiệu, thông tin chủ sở hữu và ưu/nhược điểm của mục AI tạo video. Thay đổi áp dụng cho toàn bộ trang.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-zinc-200">
          Tên trang
          <input className={FIELD} value={draft.siteName} onChange={(event) => update("siteName", event.target.value)} maxLength={60} required />
        </label>
        <label className="block text-sm font-medium text-zinc-200">
          Tên chủ sở hữu
          <input className={FIELD} value={draft.ownerName} onChange={(event) => update("ownerName", event.target.value)} maxLength={60} required />
        </label>
      </div>

      <label className="block text-sm font-medium text-zinc-200">
        Khẩu hiệu
        <input className={FIELD} value={draft.tagline} onChange={(event) => update("tagline", event.target.value)} maxLength={160} required />
      </label>

      <label className="block text-sm font-medium text-zinc-200">
        Mô tả (dùng cho SEO và chia sẻ mạng xã hội)
        <textarea className={TEXTAREA} rows={3} value={draft.description} onChange={(event) => update("description", event.target.value)} maxLength={400} required />
      </label>

      <label className="block text-sm font-medium text-zinc-200">
        Đường dẫn ảnh đại diện (nội bộ hoặc https://)
        <input className={FIELD} value={draft.avatarUrl} onChange={(event) => update("avatarUrl", event.target.value)} maxLength={300} />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-zinc-200">
          Ưu điểm của AI tạo video <span className="font-normal text-zinc-500">(mỗi dòng một ý)</span>
          <textarea className={TEXTAREA} rows={5} value={draft.videoPros} onChange={(event) => update("videoPros", event.target.value)} />
        </label>
        <label className="block text-sm font-medium text-zinc-200">
          Nhược điểm của AI tạo video <span className="font-normal text-zinc-500">(mỗi dòng một ý)</span>
          <textarea className={TEXTAREA} rows={5} value={draft.videoCons} onChange={(event) => update("videoCons", event.target.value)} />
        </label>
      </div>

      {message && (
        <p
          role={message.ok ? "status" : "alert"}
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${message.ok ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-200" : "border-rose-400/20 bg-rose-500/[0.08] text-rose-200"}`}
        >
          {message.text}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-white/[0.07] pt-4">
        <button
          type="button"
          onClick={() => {
            setDraft(toDraft(initialContent));
            setMessage(null);
          }}
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-50"
        >
          <RefreshCw className="h-4 w-4" /> Đặt lại
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Đang lưu…" : "Lưu nội dung trang"}
        </button>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-zinc-500">
        <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden /> Quản trị viên có thể sửa mọi nội dung: công cụ AI, mô hình AI và nội dung trang.
      </p>
    </form>
  );
}
