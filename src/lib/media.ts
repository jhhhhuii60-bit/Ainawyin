import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { mediaComments, mediaItems, users } from "@/db/schema";

export type MediaKind = "image" | "video";

export type MediaItem = {
  id: string;
  kind: MediaKind;
  title: string;
  note: string;
  url: string;
  contentType: string;
  size: number;
  status: "approved" | "pending";
  submitterName: string;
  createdAt: string;
};

export type MediaComment = {
  id: string;
  content: string;
  authorName: string;
  createdAt: string;
};

export function isMediaKind(value: unknown): value is MediaKind {
  return value === "image" || value === "video";
}

function toItem(row: typeof mediaItems.$inferSelect): MediaItem {
  return {
    id: row.id,
    kind: row.kind as MediaKind,
    title: row.title,
    note: row.note,
    url: row.url,
    contentType: row.contentType,
    size: row.size,
    status: row.status === "approved" ? "approved" : "pending",
    submitterName: row.submitterName,
    createdAt: row.createdAt.toISOString(),
  };
}

export async function listMedia(kind: MediaKind, status: "approved" | "pending"): Promise<MediaItem[]> {
  try {
    const rows = await db
      .select()
      .from(mediaItems)
      .where(and(eq(mediaItems.kind, kind), eq(mediaItems.status, status)))
      .orderBy(desc(status === "approved" ? mediaItems.approvedAt : mediaItems.createdAt))
      .limit(500);
    return rows.map(toItem);
  } catch (error) {
    console.error("Không tải được thư viện:", error);
    return [];
  }
}

export async function listComments(mediaId: string): Promise<MediaComment[]> {
  const rows = await db
    .select({
      id: mediaComments.id,
      content: mediaComments.content,
      createdAt: mediaComments.createdAt,
      authorName: users.name,
    })
    .from(mediaComments)
    .innerJoin(users, eq(users.id, mediaComments.userId))
    .where(eq(mediaComments.mediaId, mediaId))
    .orderBy(asc(mediaComments.createdAt))
    .limit(500);
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
