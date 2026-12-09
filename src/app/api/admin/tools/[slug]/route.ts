import { eq } from "drizzle-orm";
import { db } from "@/db";
import { aiTools, toolStats } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { getToolRow, toCatalogTool } from "@/lib/catalog";
import { parseToolWrite, readPayload } from "@/lib/catalog-validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

function notAuthorized() {
  return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
}

export async function PATCH(request: Request, { params }: Context) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });

  const { slug } = await params;
  const existing = await getToolRow(slug);
  if (!existing) return Response.json({ error: "Không tìm thấy công cụ AI." }, { status: 404 });

  const payload = readPayload(await request.json().catch(() => null));
  if (!payload) return Response.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 });
  const parsed = parseToolWrite(payload);
  if (parsed.error !== null || !parsed.value) {
    return Response.json({ error: parsed.error ?? "Dữ liệu công cụ chưa hợp lệ." }, { status: 400 });
  }

  try {
    const [row] = await db
      .update(aiTools)
      .set({ ...parsed.value, updatedAt: new Date() })
      .where(eq(aiTools.slug, slug))
      .returning();
    return Response.json({ tool: toCatalogTool(row) });
  } catch (error) {
    console.error("Không sửa được công cụ AI:", error);
    return Response.json({ error: "Không lưu được thay đổi. Vui lòng thử lại." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });

  const { slug } = await params;
  const existing = await getToolRow(slug);
  if (!existing) return Response.json({ error: "Không tìm thấy công cụ AI." }, { status: 404 });

  try {
    await db.transaction(async (tx) => {
      await tx.delete(toolStats).where(eq(toolStats.slug, slug));
      await tx.delete(aiTools).where(eq(aiTools.slug, slug));
    });
    return Response.json({ ok: true, slug });
  } catch (error) {
    console.error("Không xóa được công cụ AI:", error);
    return Response.json({ error: "Không xóa được công cụ. Vui lòng thử lại." }, { status: 500 });
  }
}
