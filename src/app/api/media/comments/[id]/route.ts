import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaComments } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { UUID_PATTERN } from "@/lib/media";

export const dynamic = "force-dynamic";

/** Quản trị viên xóa bình luận. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasTrustedSameOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  if (!isAdminApiRequest(request)) return NextResponse.json({ error: "Chỉ quản trị viên mới xóa được bình luận." }, { status: 401 });
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) return NextResponse.json({ error: "Không tìm thấy." }, { status: 404 });
  await db.delete(mediaComments).where(eq(mediaComments.id, id));
  return NextResponse.json({ ok: true });
}
