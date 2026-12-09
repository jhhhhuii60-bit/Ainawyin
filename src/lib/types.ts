// Kiểu dữ liệu dùng chung giữa server (API) và client (giao diện).

export type ModelOption = {
  id: string;
  label: string;
};

export type ConversationSummary = {
  id: string;
  title: string;
  model: string;
  updatedAt: string;
};

export type StoredMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type ConversationDetail = {
  conversation: ConversationSummary;
  messages: StoredMessage[];
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
  error?: string;
  stopped?: boolean;
};

/** Sự kiện trong luồng NDJSON do /api/chat trả về. */
export type ChatStreamEvent =
  | { type: "meta"; conversationId: string; model: string }
  | { type: "delta"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };
