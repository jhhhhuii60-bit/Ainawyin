"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { LoaderCircle, MessageSquare, Send, Trash2 } from "lucide-react";
import type { MediaComment } from "@/lib/media";

type Props = { videoId: string; isAdmin: boolean; loggedIn: boolean; returnPath: string };

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" });

export function VideoComments({ videoId, isAdmin, loggedIn, returnPath }: Props) {
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<MediaComment[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/media/${videoId}/comments`);
      const data = (await response.json()) as { comments?: MediaComment[]; error?: string };
      if (!response.ok) throw new Error(data.error);
      setComments(data.comments ?? []);
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Không tải được bình luận.");
    } finally {
      setLoading(false);
    }
  }

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && comments === null) load();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const content = String(new FormData(formElement).get("content") ?? "").trim();
    if (!content) return;
    setSending(true);
    setError("");
    try {
      const response = await fetch(`/api/media/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      const data = (await response.json()) as { comments?: MediaComment[]; error?: string };
      if (!response.ok) throw new Error(data.error);
      setComments(data.comments ?? []);
      formElement.reset();
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : "Không gửi được bình luận.");
    } finally {
      setSending(false);
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) return;
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
  }

  async function remove(id: string) {
    if (!window.confirm("Xóa bình luận này?")) return;
    const response = await fetch(`/api/media/comments/${id}`, { method: "DELETE" });
    if (response.ok) setComments((current) => current?.filter((comment) => comment.id !== id) ?? null);
  }

  return (
    <div className="border-t border-white/10 pt-3">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/10"
      >
        <MessageSquare className="h-4 w-4" aria-hidden />
        Bình luận{comments ? ` (${comments.length})` : ""}
      </button>

      {open && (
        <div className="mt-3 flex flex-col gap-3">
          {loading && <LoaderCircle className="h-4 w-4 animate-spin text-zinc-400" aria-label="Đang tải bình luận" />}
          {comments && comments.length === 0 && <p className="text-sm text-zinc-500">Chưa có bình luận nào. Hãy là người đầu tiên!</p>}
          {comments && comments.length > 0 && (
            <ul className="flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1">
              {comments.map((comment) => (
                <li key={comment.id} className="rounded-xl bg-white/[0.04] px-3 py-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-zinc-100">{comment.authorName}</span>
                    <time dateTime={comment.createdAt} className="text-zinc-500">
                      {dateFormat.format(new Date(comment.createdAt))}
                    </time>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => remove(comment.id)}
                        aria-label={`Xóa bình luận của ${comment.authorName}`}
                        className="ml-auto text-zinc-500 hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap break-words text-zinc-300">{comment.content}</p>
                </li>
              ))}
            </ul>
          )}

          {loggedIn ? (
            <form onSubmit={onSubmit} className="flex items-end gap-2">
              <label htmlFor={`comment-${videoId}`} className="sr-only">
                Viết bình luận
              </label>
              <textarea
                id={`comment-${videoId}`}
                name="content"
                rows={1}
                maxLength={1000}
                required
                onKeyDown={onKeyDown}
                placeholder="Viết bình luận…"
                className="min-h-10 flex-1 resize-y rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-violet-400/60"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Gửi bình luận"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-linear-to-r from-violet-500 to-fuchsia-500 text-white hover:brightness-110 disabled:opacity-60"
              >
                {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              <a href={`/dang-nhap?next=${encodeURIComponent(returnPath)}`} className="font-semibold text-fuchsia-300 hover:text-fuchsia-200">
                Đăng nhập
              </a>{" "}
              để bình luận.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-red-300">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
