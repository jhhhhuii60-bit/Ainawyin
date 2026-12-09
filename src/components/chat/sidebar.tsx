"use client";

import { useRef, useState } from "react";
import { Download, ExternalLink, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import { useInstallPrompt } from "@/components/pwa/use-install-prompt";
import type { ConversationSummary } from "@/lib/types";

const GROUP_LABELS = ["Hôm nay", "Hôm qua", "7 ngày qua", "Trước đó"];
const DAY_MS = 86_400_000;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function groupConversations(items: ConversationSummary[]) {
  const today = startOfDay(new Date());
  const groups = GROUP_LABELS.map((label) => ({ label, items: [] as ConversationSummary[] }));

  for (const item of items) {
    const diffDays = Math.round((today - startOfDay(new Date(item.updatedAt))) / DAY_MS);
    let index = 3;
    if (diffDays <= 0) index = 0;
    else if (diffDays === 1) index = 1;
    else if (diffDays < 7) index = 2;
    groups[index].items.push(item);
  }

  return groups.filter((group) => group.items.length > 0);
}

type SidebarProps = {
  open: boolean;
  conversations: ConversationSummary[];
  activeId: string | null;
  online: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
};

export function Sidebar({
  open,
  conversations,
  activeId,
  online,
  onClose,
  onNewChat,
  onSelect,
  onRename,
  onDelete,
}: SidebarProps) {
  const { canInstall, isInstalled, isIOS, install } = useInstallPrompt();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const editingRef = useRef<string | null>(null);
  const groups = groupConversations(conversations);

  const startEditing = (item: ConversationSummary) => {
    editingRef.current = item.id;
    setEditingId(item.id);
    setDraft(item.title);
  };

  // Enter, Escape và blur có thể cùng kích hoạt; ref đảm bảo chỉ xử lý một lần.
  const finishEditing = (save: boolean) => {
    const id = editingRef.current;
    if (!id) return;
    editingRef.current = null;
    setEditingId(null);
    const title = draft.trim();
    if (save && title) onRename(id, title);
  };

  return (
    <aside
      aria-label="Danh sách trò chuyện"
      className={`fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col border-r border-zinc-200 bg-zinc-100 shadow-2xl transition-transform duration-200 md:static md:z-auto md:max-w-none md:translate-x-0 md:shadow-none dark:border-zinc-800 dark:bg-zinc-900 ${
        open ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white">
            <MessageSquare className="h-4 w-4" />
          </div>
          <span className="font-semibold tracking-tight">Arena Chat</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng danh sách"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-200 md:hidden dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="px-3 pb-2">
        <button
          type="button"
          onClick={onNewChat}
          className="flex w-full items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-medium shadow-sm hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700"
        >
          <Plus className="h-4 w-4" />
          Cuộc trò chuyện mới
        </button>
      </div>

      <nav aria-label="Lịch sử trò chuyện" className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {groups.length === 0 ? (
          <p className="px-3 py-8 text-center text-sm text-zinc-500">Chưa có cuộc trò chuyện nào.</p>
        ) : (
          groups.map((group) => (
            <section key={group.label} className="mb-3">
              <h2 className="px-3 pt-2 pb-1 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                {group.label}
              </h2>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  if (editingId === item.id) {
                    return (
                      <li key={item.id} className="px-1">
                        <input
                          autoFocus
                          value={draft}
                          maxLength={120}
                          aria-label="Tên cuộc trò chuyện"
                          onChange={(event) => setDraft(event.target.value)}
                          onBlur={() => finishEditing(true)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              finishEditing(true);
                            } else if (event.key === "Escape") {
                              finishEditing(false);
                            }
                          }}
                          className="w-full rounded-xl border border-indigo-400 bg-white px-3 py-2 text-base ring-4 ring-indigo-500/10 outline-none md:text-sm dark:bg-zinc-950"
                        />
                      </li>
                    );
                  }

                  const isActive = item.id === activeId;
                  return (
                    <li
                      key={item.id}
                      className={`group flex items-center gap-1 rounded-xl pr-1 transition ${
                        isActive
                          ? "bg-zinc-200/90 dark:bg-zinc-800"
                          : "hover:bg-zinc-200/60 dark:hover:bg-zinc-800/70"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(item.id)}
                        aria-current={isActive ? "page" : undefined}
                        title={item.title}
                        className="min-w-0 flex-1 truncate px-3 py-2 text-left text-sm"
                      >
                        {item.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        aria-label={`Đổi tên "${item.title}"`}
                        className="shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-300/70 hover:text-zinc-800 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        aria-label={`Xóa "${item.title}"`}
                        className="shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-red-100 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 dark:hover:bg-red-950 dark:hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </nav>

      <div className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
        {canInstall && (
          <button
            type="button"
            onClick={() => void install()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-3 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            <Download className="h-4 w-4" />
            Cài đặt ứng dụng
          </button>
        )}
        {!canInstall && isIOS && !isInstalled && (
          <p className="rounded-xl bg-white p-3 text-xs leading-relaxed text-zinc-600 shadow-sm dark:bg-zinc-800 dark:text-zinc-300">
            Trên iPhone/iPad: nhấn <strong>Chia sẻ</strong> rồi chọn{" "}
            <strong>Thêm vào Màn hình chính</strong> để cài đặt.
          </p>
        )}
        {isInstalled && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400">
            Đang chạy như ứng dụng đã cài đặt.
          </p>
        )}
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${online ? "bg-emerald-500" : "bg-amber-500"}`} />
            {online ? "Trực tuyến" : "Ngoại tuyến"}
          </span>
          <a
            href="https://arena.ai/chat"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            arena.ai <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </aside>
  );
}
