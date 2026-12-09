"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Plus, WifiOff, X } from "lucide-react";
import { ApiError, apiRequest, describeError, getClientId, newId } from "@/lib/client";
import type {
  ChatMessage,
  ChatStreamEvent,
  ConversationDetail,
  ConversationSummary,
  ModelOption,
  StoredMessage,
} from "@/lib/types";
import { Composer } from "./composer";
import { MessageList } from "./message-list";
import { Sidebar } from "./sidebar";

const LAST_CONVERSATION_KEY = "arena-chat:last-conversation";
const MODEL_KEY = "arena-chat:model";
const NEW_CHAT_TITLE = "Cuộc trò chuyện mới";

type ModelsResponse = {
  live: boolean;
  models: ModelOption[];
  defaultModel: string;
};

function toChatMessage(message: StoredMessage): ChatMessage {
  return { id: message.id, role: message.role, content: message.content };
}

export function ChatApp() {
  const [clientId, setClientId] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const [live, setLive] = useState(false);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [model, setModel] = useState("");
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const streamingRef = useRef(false);

  const activeTitle = conversations.find((item) => item.id === activeId)?.title ?? NEW_CHAT_TITLE;
  const modelOptions =
    model && !models.some((item) => item.id === model)
      ? [...models, { id: model, label: model }]
      : models;
  const currentModelLabel = models.find((item) => item.id === model)?.label ?? model;

  useEffect(() => {
    setClientId(getClientId());
    setOnline(navigator.onLine);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const refreshConversations = useCallback(async (deviceId: string) => {
    try {
      const data = await apiRequest<{ conversations: ConversationSummary[] }>(
        "/api/conversations",
        deviceId,
      );
      setConversations(data.conversations);
    } catch {
      // Ngoại tuyến: giữ danh sách hiện tại (đã được service worker lưu đệm)
    }
  }, []);

  const startNewChat = useCallback(() => {
    abortRef.current?.abort();
    window.localStorage.removeItem(LAST_CONVERSATION_KEY);
    setActiveId(null);
    setMessages([]);
    setNotice(null);
    setSidebarOpen(false);
  }, []);

  const openConversation = useCallback(
    async (id: string) => {
      if (!clientId) return;
      abortRef.current?.abort();
      setSidebarOpen(false);
      setNotice(null);
      setActiveId(id);
      setLoadingConversation(true);
      window.localStorage.setItem(LAST_CONVERSATION_KEY, id);
      try {
        const data = await apiRequest<ConversationDetail>(`/api/conversations/${id}`, clientId);
        setMessages(data.messages.map(toChatMessage));
        setModel(data.conversation.model);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          startNewChat();
          return;
        }
        setNotice(describeError(error, "Không tải được cuộc trò chuyện."));
      } finally {
        setLoadingConversation(false);
      }
    },
    [clientId, startNewChat],
  );

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const data = await apiRequest<ModelsResponse>("/api/models", clientId);
        if (cancelled) return;
        const saved = window.localStorage.getItem(MODEL_KEY);
        setLive(data.live);
        setModels(data.models);
        setModel(
          saved && data.models.some((item) => item.id === saved) ? saved : data.defaultModel,
        );
      } catch {
        // Không tải được danh sách mô hình (ví dụ đang ngoại tuyến và chưa có bản đệm)
      }

      await refreshConversations(clientId);
      const lastId = window.localStorage.getItem(LAST_CONVERSATION_KEY);
      if (lastId && !cancelled) await openConversation(lastId);
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [clientId, openConversation, refreshConversations]);

  const changeModel = (id: string) => {
    setModel(id);
    window.localStorage.setItem(MODEL_KEY, id);
  };

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!clientId || !text || streamingRef.current) return;
      if (!online) {
        setNotice("Bạn đang ngoại tuyến. Hãy kết nối mạng để gửi tin nhắn.");
        return;
      }

      const controller = new AbortController();
      const assistantId = newId();
      const outcome: { error?: string; stopped: boolean } = { stopped: false };
      abortRef.current = controller;
      streamingRef.current = true;
      setIsStreaming(true);
      setNotice(null);
      setMessages((prev) => [
        ...prev,
        { id: newId(), role: "user", content: text },
        { id: assistantId, role: "assistant", content: "", pending: true },
      ]);

      const updateAssistant = (update: (message: ChatMessage) => ChatMessage) => {
        setMessages((prev) => prev.map((item) => (item.id === assistantId ? update(item) : item)));
      };

      const handleEvent = (event: ChatStreamEvent) => {
        switch (event.type) {
          case "meta":
            if (!controller.signal.aborted) {
              setActiveId(event.conversationId);
              window.localStorage.setItem(LAST_CONVERSATION_KEY, event.conversationId);
              setModel(event.model);
            }
            break;
          case "delta": {
            const chunk = event.text;
            updateAssistant((item) => ({ ...item, content: item.content + chunk }));
            break;
          }
          case "error":
            outcome.error = event.message;
            break;
          case "done":
            break;
        }
      };

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-client-id": clientId },
          body: JSON.stringify({ conversationId: activeId, message: text, model }),
          signal: controller.signal,
        });
        if (!response.ok || !response.body) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error ?? `Lỗi máy chủ (${response.status}).`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          let newlineIndex = buffer.indexOf("\n");
          while (newlineIndex !== -1) {
            const line = buffer.slice(0, newlineIndex).trim();
            buffer = buffer.slice(newlineIndex + 1);
            newlineIndex = buffer.indexOf("\n");
            if (line) handleEvent(JSON.parse(line) as ChatStreamEvent);
          }
        }
      } catch (error) {
        if (controller.signal.aborted) {
          outcome.stopped = true;
        } else {
          outcome.error = describeError(error, "Không gửi được tin nhắn.");
        }
      } finally {
        updateAssistant((item) => ({
          ...item,
          pending: false,
          error: outcome.error,
          stopped: outcome.stopped,
        }));
        if (abortRef.current === controller) abortRef.current = null;
        streamingRef.current = false;
        setIsStreaming(false);
        await refreshConversations(clientId);
      }
    },
    [activeId, clientId, model, online, refreshConversations],
  );

  const renameConversation = useCallback(
    async (id: string, title: string) => {
      if (!clientId) return;
      const nextTitle = title.trim().slice(0, 120);
      if (!nextTitle) return;
      try {
        await apiRequest(`/api/conversations/${id}`, clientId, {
          method: "PATCH",
          body: JSON.stringify({ title: nextTitle }),
        });
        setConversations((prev) =>
          prev.map((item) => (item.id === id ? { ...item, title: nextTitle } : item)),
        );
      } catch (error) {
        setNotice(describeError(error, "Không đổi được tên cuộc trò chuyện."));
      }
    },
    [clientId],
  );

  const deleteConversation = useCallback(
    async (id: string) => {
      if (!clientId) return;
      if (!window.confirm("Xóa cuộc trò chuyện này? Hành động này không thể hoàn tác.")) return;
      try {
        await apiRequest(`/api/conversations/${id}`, clientId, { method: "DELETE" });
        setConversations((prev) => prev.filter((item) => item.id !== id));
        if (id === activeId) startNewChat();
      } catch (error) {
        setNotice(describeError(error, "Không xóa được cuộc trò chuyện."));
      }
    },
    [activeId, clientId, startNewChat],
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden">
      <Sidebar
        open={sidebarOpen}
        conversations={conversations}
        activeId={activeId}
        online={online}
        onClose={() => setSidebarOpen(false)}
        onNewChat={startNewChat}
        onSelect={(id) => void openConversation(id)}
        onRename={(id, title) => void renameConversation(id, title)}
        onDelete={(id) => void deleteConversation(id)}
      />

      {sidebarOpen && (
        <button
          type="button"
          aria-label="Đóng danh sách"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-zinc-900/40 md:hidden"
        />
      )}

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-2 border-b border-zinc-200/80 bg-white/80 px-3 py-2.5 backdrop-blur-md md:px-5 dark:border-zinc-800 dark:bg-zinc-950/80">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở danh sách trò chuyện"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Menu className="h-5 w-5" />
          </button>

          <h1 className="min-w-0 flex-1 truncate text-sm font-semibold md:text-base">
            {activeTitle}
          </h1>

          <label htmlFor="model-select" className="sr-only">
            Chọn mô hình
          </label>
          <select
            id="model-select"
            value={model}
            onChange={(event) => changeModel(event.target.value)}
            disabled={isStreaming || models.length === 0}
            className="max-w-[10.5rem] truncate rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-base outline-none focus:border-indigo-500 disabled:opacity-60 md:max-w-xs md:text-sm dark:border-zinc-700 dark:bg-zinc-900"
          >
            {models.length === 0 ? (
              <option value="">Đang tải mô hình…</option>
            ) : (
              modelOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))
            )}
          </select>

          <button
            type="button"
            onClick={startNewChat}
            aria-label="Cuộc trò chuyện mới"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 md:hidden dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <Plus className="h-5 w-5" />
          </button>
        </header>

        {!online && (
          <div
            role="status"
            className="flex items-center gap-2 bg-amber-100 px-4 py-2 text-sm text-amber-900 dark:bg-amber-950/70 dark:text-amber-200"
          >
            <WifiOff className="h-4 w-4 shrink-0" />
            Bạn đang ngoại tuyến. Vẫn xem được lịch sử đã lưu; gửi tin nhắn sẽ khả dụng khi có mạng.
          </div>
        )}

        {!live && models.length > 0 && (
          <div className="bg-indigo-50 px-4 py-2 text-xs text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200">
            Chế độ demo: chưa có API key. Sao chép <code className="font-mono">.env.example</code>{" "}
            thành <code className="font-mono">.env</code> và điền <code className="font-mono">LLM_API_KEY</code>{" "}
            để dùng mô hình AI thật.
          </div>
        )}

        {notice && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 bg-red-50 px-4 py-2 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300"
          >
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Đóng thông báo"
              className="shrink-0 rounded p-0.5 hover:bg-red-100 dark:hover:bg-red-900/50"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <MessageList
          messages={messages}
          loading={loadingConversation}
          live={live}
          conversationKey={activeId}
          onSuggest={(prompt) => void sendMessage(prompt)}
        />

        <Composer
          disabled={!online || !clientId}
          streaming={isStreaming}
          placeholder={
            live
              ? `Nhắn tin cho ${currentModelLabel || "mô hình AI"}…`
              : "Nhập tin nhắn để thử chế độ demo…"
          }
          onSend={(text) => void sendMessage(text)}
          onStop={stopStreaming}
        />
      </main>
    </div>
  );
}
