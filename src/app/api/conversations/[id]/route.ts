import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { getOwnerId, isUuid, jsonError, MISSING_CLIENT_ID_MESSAGE } from "@/lib/api";

export const dynamic = "force-dynamic";

type ConversationRouteContext = { params: Promise<{ id: string }> };

const CONVERSATION_NOT_FOUND = "Không tìm thấy cuộc trò chuyện.";
const INVALID_ID = "Mã cuộc trò chuyện không hợp lệ.";

export async function GET(req: Request, { params }: ConversationRouteContext) {
  const ownerId = getOwnerId(req);
  if (!ownerId) return jsonError(MISSING_CLIENT_ID_MESSAGE, 400);

  const { id } = await params;
  if (!isUuid(id)) return jsonError(INVALID_ID, 400);

  const [conversation] = await db
    .select({
      id: conversations.id,
      title: conversations.title,
      model: conversations.model,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.ownerId, ownerId)))
    .limit(1);
  if (!conversation) return jsonError(CONVERSATION_NOT_FOUND, 404);

  const rows = await db
    .select({
      id: messages.id,
      role: messages.role,
      content: messages.content,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(and(eq(messages.conversationId, id), inArray(messages.role, ["user", "assistant"])))
    .orderBy(asc(messages.createdAt));

  return Response.json({
    conversation: {
      id: conversation.id,
      title: conversation.title,
      model: conversation.model,
      updatedAt: conversation.updatedAt.toISOString(),
    },
    messages: rows.map((row) => ({
      id: row.id,
      role: row.role === "assistant" ? "assistant" : "user",
      content: row.content,
      createdAt: row.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: Request, { params }: ConversationRouteContext) {
  const ownerId = getOwnerId(req);
  if (!ownerId) return jsonError(MISSING_CLIENT_ID_MESSAGE, 400);

  const { id } = await params;
  if (!isUuid(id)) return jsonError(INVALID_ID, 400);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const rawTitle = body?.title;
  const title = typeof rawTitle === "string" ? rawTitle.trim().slice(0, 120) : "";
  if (!title) return jsonError("Tiêu đề không được để trống.", 400);

  const [updated] = await db
    .update(conversations)
    .set({ title })
    .where(and(eq(conversations.id, id), eq(conversations.ownerId, ownerId)))
    .returning({ id: conversations.id, title: conversations.title });
  if (!updated) return jsonError(CONVERSATION_NOT_FOUND, 404);

  return Response.json({ conversation: updated });
}

export async function DELETE(req: Request, { params }: ConversationRouteContext) {
  const ownerId = getOwnerId(req);
  if (!ownerId) return jsonError(MISSING_CLIENT_ID_MESSAGE, 400);

  const { id } = await params;
  if (!isUuid(id)) return jsonError(INVALID_ID, 400);

  const [deleted] = await db
    .delete(conversations)
    .where(and(eq(conversations.id, id), eq(conversations.ownerId, ownerId)))
    .returning({ id: conversations.id });
  if (!deleted) return jsonError(CONVERSATION_NOT_FOUND, 404);

  return Response.json({ ok: true });
}
