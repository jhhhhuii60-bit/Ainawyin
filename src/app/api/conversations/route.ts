import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversations } from "@/db/schema";
import { getOwnerId, jsonError, MISSING_CLIENT_ID_MESSAGE } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const ownerId = getOwnerId(req);
  if (!ownerId) return jsonError(MISSING_CLIENT_ID_MESSAGE, 400);

  const rows = await db
    .select({
      id: conversations.id,
      title: conversations.title,
      model: conversations.model,
      updatedAt: conversations.updatedAt,
    })
    .from(conversations)
    .where(eq(conversations.ownerId, ownerId))
    .orderBy(desc(conversations.updatedAt))
    .limit(200);

  return Response.json({
    conversations: rows.map((row) => ({
      id: row.id,
      title: row.title,
      model: row.model,
      updatedAt: row.updatedAt.toISOString(),
    })),
  });
}
