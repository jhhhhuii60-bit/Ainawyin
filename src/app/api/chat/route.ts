import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { getOwnerId, isUuid, jsonError, MISSING_CLIENT_ID_MESSAGE } from "@/lib/api";
import { streamChatCompletion, streamDemoReply, SYSTEM_PROMPT, type ChatTurn } from "@/lib/llm";
import { getLlmConfig, resolveModel } from "@/lib/models";
import type { ChatStreamEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_MESSAGE_CHARS = 16_000;
const HISTORY_LIMIT = 40;
const DEFAULT_TITLE = "Cuộc trò chuyện mới";

function makeTitle(text: string): string {
  const firstLine = text.split("\n")[0]?.trim() ?? "";
  if (!firstLine) return DEFAULT_TITLE;
  return firstLine.length > 60 ? `${firstLine.slice(0, 60).trimEnd()}…` : firstLine;
}

function toErrorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : "Đã xảy ra lỗi khi tạo câu trả lời.";
}

/**
 * Nhận tin nhắn của người dùng, lưu vào PostgreSQL và trả về câu trả lời dạng NDJSON
 * (mỗi dòng là một ChatStreamEvent) để giao diện hiển thị theo thời gian thực.
 */
export async function POST(req: Request) {
  const ownerId = getOwnerId(req);
  if (!ownerId) return jsonError(MISSING_CLIENT_ID_MESSAGE, 400);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const rawMessage = body?.message;
  const rawConversationId = body?.conversationId;
  const rawModel = body?.model;

  const text = typeof rawMessage === "string" ? rawMessage.trim() : "";
  if (!text) return jsonError("Tin nhắn không được để trống.", 400);
  if (text.length > MAX_MESSAGE_CHARS) {
    return jsonError(`Tin nhắn quá dài (tối đa ${MAX_MESSAGE_CHARS} ký tự).`, 413);
  }

  const requestedId =
    typeof rawConversationId === "string" && rawConversationId ? rawConversationId : null;
  if (requestedId && !isUuid(requestedId)) {
    return jsonError("Mã cuộc trò chuyện không hợp lệ.", 400);
  }

  const model = resolveModel(typeof rawModel === "string" ? rawModel : null);
  const live = getLlmConfig().live;

  let conversationId: string;
  if (requestedId) {
    const [existing] = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(eq(conversations.id, requestedId), eq(conversations.ownerId, ownerId)))
      .limit(1);
    if (!existing) return jsonError("Không tìm thấy cuộc trò chuyện.", 404);

    conversationId = existing.id;
    await db
      .update(conversations)
      .set({ model, updatedAt: new Date() })
      .where(eq(conversations.id, conversationId));
  } else {
    const [created] = await db
      .insert(conversations)
      .values({ ownerId, model, title: makeTitle(text) })
      .returning({ id: conversations.id });
    conversationId = created.id;
  }
  const convId: string = conversationId;

  await db.insert(messages).values({ conversationId: convId, role: "user", content: text });

  const recent = await db
    .select({ role: messages.role, content: messages.content })
    .from(messages)
    .where(eq(messages.conversationId, convId))
    .orderBy(desc(messages.createdAt))
    .limit(HISTORY_LIMIT);

  const history: ChatTurn[] = recent.reverse().map(
    (row): ChatTurn => ({
      role: row.role === "assistant" ? "assistant" : "user",
      content: row.content,
    }),
  );

  const upstreamAbort = new AbortController();
  req.signal.addEventListener("abort", () => upstreamAbort.abort(), { once: true });

  const source = live
    ? streamChatCompletion({
        model,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
        signal: upstreamAbort.signal,
      })
    : streamDemoReply(text, upstreamAbort.signal);
  const iterator = source[Symbol.asyncIterator]();

  const encoder = new TextEncoder();
  let fullText = "";
  let finalized = false;

  // Lưu câu trả lời của trợ lý, kể cả khi người dùng bấm dừng giữa chừng.
  const finalize = async () => {
    if (finalized) return;
    finalized = true;
    if (!fullText.trim()) return;
    try {
      await db.insert(messages).values({
        conversationId: convId,
        role: "assistant",
        content: fullText,
        model,
      });
      await db
        .update(conversations)
        .set({ updatedAt: new Date() })
        .where(eq(conversations.id, convId));
    } catch (error) {
      console.error("Không lưu được câu trả lời của trợ lý:", error);
    }
  };

  const send = (controller: ReadableStreamDefaultController<Uint8Array>, event: ChatStreamEvent) => {
    try {
      controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
    } catch {
      // Client đã ngắt kết nối
    }
  };

  const close = (controller: ReadableStreamDefaultController<Uint8Array>) => {
    try {
      controller.close();
    } catch {
      // Stream đã đóng
    }
  };

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      send(controller, { type: "meta", conversationId: convId, model });
    },
    async pull(controller) {
      try {
        const result = await iterator.next();
        if (result.done) {
          await finalize();
          send(controller, { type: "done" });
          close(controller);
          return;
        }
        const chunk = result.value;
        fullText += chunk;
        send(controller, { type: "delta", text: chunk });
      } catch (error) {
        await finalize();
        if (!req.signal.aborted) {
          send(controller, { type: "error", message: toErrorMessage(error) });
        }
        close(controller);
      }
    },
    async cancel() {
      upstreamAbort.abort();
      await finalize();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
