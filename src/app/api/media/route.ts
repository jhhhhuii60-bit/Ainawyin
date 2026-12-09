import { head } from "@vercel/blob";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { mediaItems } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { isMediaKind } from "@/lib/media";
import { getCurrentUser } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

function cleanText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Ghi nhận tệp vừa tải lên: quản trị viên đăng thẳng, người dùng gửi chờ duyệt. */
export async function POST(request: Request) {
  if (!hasTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }
  const admin = isAdminApiRequest(request);
  const user = await getCurrentUser();
  if (!admin && !user) {
    return NextResponse.json({ error: "Bạn cần đăng nhập để gửi tệp." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const kind = body?.kind;
  const url = typeof body?.url === "string" ? body.url : "";
  if (!isMediaKind(kind) || !url) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  let blob;
  try {
    blob = await head(url);
  } catch {
    return NextResponse.json({ error: "Không tìm thấy tệp đã tải lên." }, { status: 400 });
  }
  const expectedType = kind === "image" ? "image/" : "video/";
  if (!blob.pathname.startsWith(`media/${kind}/`) || !blob.contentType.startsWith(expectedType)) {
    return NextResponse.json({ error: "Tệp không đúng định dạng." }, { status: 400 });
  }

  const [duplicate] = await db.select({ id: mediaItems.id }).from(mediaItems).where(eq(mediaItems.pathname, blob.pathname)).limit(1);
  if (duplicate) return NextResponse.json({ error: "Tệp này đã được ghi nhận." }, { status: 409 });

  const now = new Date();
  const [row] = await db
    .insert(mediaItems)
    .values({
      kind,
      title: admin ? cleanText(body?.title, 200) : "",
      note: cleanText(body?.note, 500),
      pathname: blob.pathname,
      url: blob.url,
      contentType: blob.contentType,
      size: blob.size,
      status: admin ? "approved" : "pending",
      submittedBy: user?.id ?? null,
      submitterName: admin ? "Quản trị viên" : (user?.name ?? ""),
      approvedAt: admin ? now : null,
    })
    .returning({ id: mediaItems.id, status: mediaItems.status });

  return NextResponse.json({ ok: true, id: row.id, status: row.status });
}
