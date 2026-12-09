"use client";

import { useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Check, Copy } from "lucide-react";
import type { ChatMessage } from "@/lib/types";

const markdownComponents: Components = {
  a: ({ node: _node, ...props }) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-indigo-600 underline underline-offset-2 hover:text-indigo-500 dark:text-indigo-400"
    />
  ),
  p: ({ node: _node, ...props }) => (
    <p {...props} className="my-2 leading-relaxed first:mt-0 last:mb-0" />
  ),
  h1: ({ node: _node, ...props }) => (
    <h1 {...props} className="mt-5 mb-2 text-xl font-semibold first:mt-0" />
  ),
  h2: ({ node: _node, ...props }) => (
    <h2 {...props} className="mt-5 mb-2 text-lg font-semibold first:mt-0" />
  ),
  h3: ({ node: _node, ...props }) => (
    <h3 {...props} className="mt-4 mb-1.5 text-base font-semibold first:mt-0" />
  ),
  ul: ({ node: _node, ...props }) => (
    <ul {...props} className="my-2 list-disc space-y-1 pl-6" />
  ),
  ol: ({ node: _node, ...props }) => (
    <ol {...props} className="my-2 list-decimal space-y-1 pl-6" />
  ),
  li: ({ node: _node, ...props }) => <li {...props} className="leading-relaxed" />,
  blockquote: ({ node: _node, ...props }) => (
    <blockquote
      {...props}
      className="my-3 border-l-4 border-zinc-300 pl-4 text-zinc-600 dark:border-zinc-700 dark:text-zinc-400"
    />
  ),
  hr: ({ node: _node, ...props }) => (
    <hr {...props} className="my-4 border-zinc-200 dark:border-zinc-800" />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table {...props} className="w-full border-collapse text-left text-sm" />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th
      {...props}
      className="border-b border-zinc-200 bg-zinc-100/70 px-3 py-2 font-semibold dark:border-zinc-800 dark:bg-zinc-800/60"
    />
  ),
  td: ({ node: _node, ...props }) => (
    <td
      {...props}
      className="border-b border-zinc-100 px-3 py-2 align-top last:border-b-0 dark:border-zinc-800/70"
    />
  ),
  pre: ({ node: _node, ...props }) => (
    <pre
      {...props}
      className="my-3 overflow-x-auto rounded-xl bg-zinc-900 p-4 font-mono text-[13px] leading-relaxed text-zinc-100 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-zinc-100"
    />
  ),
  code: ({ node: _node, className, ...props }) => (
    <code
      {...props}
      className={
        className ??
        "rounded-md bg-zinc-200/80 px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100"
      }
    />
  ),
};

export function MessageItem({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-3xl bg-zinc-900 px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap break-words text-white shadow-sm sm:max-w-[75%] dark:bg-zinc-100 dark:text-zinc-900">
          {message.content}
        </div>
      </div>
    );
  }

  return <AssistantMessage message={message} />;
}

function AssistantMessage({ message }: { message: ChatMessage }) {
  const [copied, setCopied] = useState(false);
  const showTyping = Boolean(message.pending) && !message.content;

  const copyContent = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Trình duyệt không cho phép sao chép
    }
  };

  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-[11px] font-bold text-white shadow-sm">
        AI
      </div>

      <div className="min-w-0 flex-1 text-[15px] break-words">
        {showTyping ? (
          <div className="flex items-center gap-1 py-2" aria-label="Đang trả lời">
            <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.3s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.15s]" />
            <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
          </div>
        ) : (
          <div className="leading-relaxed">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {message.content}
            </ReactMarkdown>
            {message.pending && (
              <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-zinc-400 align-middle" />
            )}
          </div>
        )}

        {message.error && (
          <div className="mt-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
            ⚠️ {message.error}
          </div>
        )}

        {message.stopped && <p className="mt-2 text-xs text-zinc-500">Đã dừng tạo câu trả lời.</p>}

        {!message.pending && message.content && (
          <button
            type="button"
            onClick={copyContent}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Đã sao chép" : "Sao chép"}
          </button>
        )}
      </div>
    </div>
  );
}
