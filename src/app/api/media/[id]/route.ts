import { del } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaItems } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { UUID_PATTERN } from "@/lib/media";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

function guard(request: Request) {
  if (!hasTrustedSameOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  if (!isAdminApiRequest(request)) return NextResponse.json({ error: "Chỉ quản trị viên mới làm được việc này." }, { status: 401 });
  return null;
}

/** Quản trị viên đặt tên và/hoặc phê duyệt tệp. */
export async function PATCH(request: Request, { params }: Context) {
  const denied = guard(request);
  if (denied) return denied;
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const update: Partial<typeof mediaItems.$inferInsert> = {};
  if (typeof body?.title === "string") update.title = body.title.trim().slice(0, 200);
  if (body?.approve === true) {
    update.status = "approved";
    update.approvedAt = new Date();
  }
  if (Object.keys(update).length === 0) return NextResponse.json({ error: "Không có thay đổi." }, { status: 400 });

  const [row] = await db.update(mediaItems).set(update).where(eq(mediaItems.id, id)).returning({ id: mediaItems.id });
  if (!row) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

/** Quản trị viên xóa (hoặc từ chối) tệp — xóa cả tệp trên Blob. */
export async function DELETE(request: Request, { params }: Context) {
  const denied = guard(request);
  if (denied) return denied;
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });

  const [row] = await db.delete(mediaItems).where(eq(mediaItems.id, id)).returning({ url: mediaItems.url });
  if (!row) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  await del(row.url).catch((error) => console.error("Không xóa được tệp Blob:", error));
  return NextResponse.json({ ok: true });
}
