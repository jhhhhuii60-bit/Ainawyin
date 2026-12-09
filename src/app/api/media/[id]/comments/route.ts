import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaComments, mediaItems } from "@/db/schema";
import { hasTrustedSameOrigin } from "@/lib/admin-auth";
import { UUID_PATTERN, listComments } from "@/lib/media";
import { rateLimit } from "@/lib/rate-limit";
import { getCurrentUser } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

async function approvedVideo(id: string) {
  if (!UUID_PATTERN.test(id)) return false;
  const [row] = await db
    .select({ id: mediaItems.id })
    .from(mediaItems)
    .where(and(eq(mediaItems.id, id), eq(mediaItems.kind, "video"), eq(mediaItems.status, "approved")))
    .limit(1);
  return Boolean(row);
}

export async function GET(_request: Request, { params }: Context) {
  const { id } = await params;
  if (!(await approvedVideo(id))) return NextResponse.json({ error: "Không tìm thấy video." }, { status: 404 });
  return NextResponse.json({ comments: await listComments(id) });
}

export async function POST(request: Request, { params }: Context) {
  if (!hasTrustedSameOrigin(request)) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Bạn cần đăng nhập để bình luận." }, { status: 401 });

  const { id } = await params;
  if (!(await approvedVideo(id))) return NextResponse.json({ error: "Không tìm thấy video." }, { status: 404 });
  if (!rateLimit(`comment:${user.id}`, 10, 60_000)) {
    return NextResponse.json({ error: "Bạn bình luận quá nhanh, vui lòng đợi một chút." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const content = typeof body?.content === "string" ? body.content.trim() : "";
  if (!content || content.length > 1000) {
    return NextResponse.json({ error: "Bình luận cần từ 1 đến 1000 ký tự." }, { status: 400 });
  }

  await db.insert(mediaComments).values({ mediaId: id, userId: user.id, content });
  return NextResponse.json({ comments: await listComments(id) });
}
