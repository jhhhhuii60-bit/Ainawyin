import { getLlmConfig } from "@/lib/models";

export type ChatTurn = {
  role: "system" | "user" | "assistant";
  content: string;
};

export const SYSTEM_PROMPT = [
  "Bạn là Arena Chat, một trợ lý AI hữu ích, chính xác và thân thiện.",
  "Luôn trả lời bằng cùng ngôn ngữ với người dùng, trừ khi họ yêu cầu khác.",
  "Khi phù hợp, dùng Markdown (danh sách, bảng, khối mã) để câu trả lời dễ đọc.",
].join(" ");

type SseEvent = { kind: "delta"; text: string } | { kind: "done" };

type CompletionChunk = {
  error?: { message?: string };
  choices?: Array<{ delta?: { content?: string | null } }>;
};

/** Phân tích một dòng SSE theo định dạng OpenAI Chat Completions (stream: true). */
function parseSseLine(line: string): SseEvent | null {
  if (!line.startsWith("data:")) return null;
  const data = line.slice(5).trim();
  if (!data) return null;
  if (data === "[DONE]") return { kind: "done" };

  let chunk: CompletionChunk;
  try {
    chunk = JSON.parse(data) as CompletionChunk;
  } catch {
    return null;
  }
  if (chunk.error) {
    throw new Error(chunk.error.message || "Nhà cung cấp AI báo lỗi khi đang trả lời.");
  }
  const text = chunk.choices?.[0]?.delta?.content;
  return typeof text === "string" && text.length > 0 ? { kind: "delta", text } : null;
}

/** Gọi API Chat Completions dạng streaming và phát ra từng đoạn văn bản. */
export async function* streamChatCompletion(options: {
  model: string;
  messages: ChatTurn[];
  signal?: AbortSignal;
}): AsyncGenerator<string, void, unknown> {
  const { apiKey, baseUrl } = getLlmConfig();

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model: options.model, messages: options.messages, stream: true }),
    signal: options.signal,
    cache: "no-store",
  });

  if (!response.ok || !response.body) {
    const detail = (await response.text().catch(() => "")).slice(0, 300);
    throw new Error(
      `Nhà cung cấp AI trả về lỗi ${response.status}.${detail ? ` Chi tiết: ${detail}` : ""}`,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });

      let newlineIndex = buffer.indexOf("\n");
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);
        newlineIndex = buffer.indexOf("\n");

        const event = parseSseLine(line);
        if (event?.kind === "done") return;
        if (event?.kind === "delta") yield event.text;
      }

      if (done) break;
    }

    const tail = parseSseLine(buffer.trim());
    if (tail?.kind === "delta") yield tail.text;
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

/** Chế độ demo khi chưa có API key: phát câu trả lời hướng dẫn theo từng từ. */
export async function* streamDemoReply(
  userText: string,
  signal?: AbortSignal,
): AsyncGenerator<string, void, unknown> {
  const preview = userText.length > 160 ? `${userText.slice(0, 160)}…` : userText;
  const reply = [
    "👋 Xin chào! Arena Chat đang chạy ở **chế độ demo** vì chưa cấu hình API key.",
    "",
    `Bạn vừa viết: *"${preview}"*`,
    "",
    "Để trò chuyện với mô hình AI thật:",
    "",
    "1. Sao chép `.env.example` thành `.env`.",
    "2. Điền `LLM_API_KEY` (và `LLM_BASE_URL`, `LLM_MODELS` nếu cần).",
    "3. Khởi động lại ứng dụng.",
  ].join("\n");

  for (const token of reply.split(/(\s+)/).filter(Boolean)) {
    if (signal?.aborted) return;
    yield token;
    await new Promise((resolve) => setTimeout(resolve, 18));
  }
}
