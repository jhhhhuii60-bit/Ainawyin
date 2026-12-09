"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Square } from "lucide-react";

type ComposerProps = {
  disabled: boolean;
  streaming: boolean;
  placeholder: string;
  onSend: (text: string) => void;
  onStop: () => void;
};

export function Composer({ disabled, streaming, placeholder, onSend, onStop }: ComposerProps) {
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && value.trim().length > 0;

  // Tự động co giãn chiều cao ô nhập theo nội dung (tối đa 200px)
  useEffect(() => {
    const element = textareaRef.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 200)}px`;
  }, [value]);

  const send = () => {
    if (!canSend) return;
    onSend(value);
    setValue("");
  };

  // Nút gửi đổi thành nút "Dừng" khi đang trả lời
  const handleButtonClick = () => {
    if (streaming) onStop();
    else send();
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:px-6">
      <div className="flex items-end gap-2 rounded-3xl border border-zinc-200 bg-white p-2 shadow-sm transition focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 dark:border-zinc-800 dark:bg-zinc-900">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          placeholder={placeholder}
          aria-label="Nhập tin nhắn"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              // Enter chỉ gửi tin nhắn, không làm dừng câu trả lời đang chạy
              if (!streaming) send();
            }
          }}
          className="max-h-[200px] min-h-10 flex-1 resize-none bg-transparent px-3 py-2.5 text-base leading-6 outline-none placeholder:text-zinc-400 md:text-[15px]"
        />
        <button
          type="button"
          onClick={handleButtonClick}
          disabled={!streaming && !canSend}
          aria-label={streaming ? "Dừng tạo câu trả lời" : "Gửi tin nhắn"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 dark:disabled:bg-zinc-700"
        >
          {streaming ? <Square className="h-4 w-4 fill-current" /> : <ArrowUp className="h-5 w-5" />}
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] text-zinc-400">
        Enter để gửi · Shift + Enter để xuống dòng · AI có thể trả lời chưa chính xác, hãy kiểm tra thông tin quan trọng.
      </p>
    </div>
  );
}
