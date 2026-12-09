"use client";

import { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { MessageItem } from "./message-item";

const SUGGESTIONS = [
  {
    title: "Viết email",
    prompt: "Giúp tôi viết email xin nghỉ phép gọn gàng, lịch sự gửi cho quản lý.",
  },
  {
    title: "Giải thích dễ hiểu",
    prompt: "Giải thích blockchain cho người chưa biết gì về công nghệ, dùng ví dụ đời thường.",
  },
  {
    title: "Lập trình",
    prompt: "Viết hàm Python đọc file CSV và tính tổng doanh thu theo từng tháng.",
  },
  {
    title: "Học tập",
    prompt: "Lập kế hoạch học tiếng Anh giao tiếp trong 30 ngày, mỗi ngày 30 phút.",
  },
];

type MessageListProps = {
  messages: ChatMessage[];
  loading: boolean;
  live: boolean;
  conversationKey: string | null;
  onSuggest: (prompt: string) => void;
};

export function MessageList({
  messages,
  loading,
  live,
  conversationKey,
  onSuggest,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickToBottomRef = useRef(true);

  useEffect(() => {
    stickToBottomRef.current = true;
  }, [conversationKey]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    if (messages[messages.length - 1]?.role === "user") stickToBottomRef.current = true;
    if (stickToBottomRef.current) element.scrollTop = element.scrollHeight;
  }, [messages]);

  const handleScroll = () => {
    const element = scrollRef.current;
    if (!element) return;
    stickToBottomRef.current =
      element.scrollHeight - element.scrollTop - element.clientHeight < 120;
  };

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className="scrollbar-thin min-h-0 flex-1 overflow-y-auto"
    >
      {loading ? (
        <p className="py-16 text-center text-sm text-zinc-500">Đang tải cuộc trò chuyện…</p>
      ) : messages.length === 0 ? (
        <Welcome live={live} onSuggest={onSuggest} />
      ) : (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 md:px-6">
          {messages.map((message) => (
            <MessageItem key={message.id} message={message} />
          ))}
        </div>
      )}
    </div>
  );
}

function Welcome({ live, onSuggest }: { live: boolean; onSuggest: (prompt: string) => void }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-10 md:px-6 md:py-16">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <Sparkles className="h-7 w-7" />
        </div>
        <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
          Hôm nay bạn muốn hỏi điều gì?
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          {live
            ? "Chọn mô hình ở góc trên bên phải rồi bắt đầu trò chuyện."
            : "Đang chạy chế độ demo. Thêm API key vào file .env để trò chuyện với mô hình AI thật."}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {SUGGESTIONS.map((item) => (
          <button
            key={item.title}
            type="button"
            onClick={() => onSuggest(item.prompt)}
            className="rounded-2xl border border-zinc-200 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700"
          >
            <p className="text-sm font-semibold">{item.title}</p>
            <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
              {item.prompt}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
