import { eq } from "drizzle-orm";
import { db } from "@/db";
import { aiModels } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { getModelRow, toCatalogModel } from "@/lib/catalog";
import { parseModelWrite, readPayload } from "@/lib/catalog-validation";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ slug: string }> };

function notAuthorized() {
  return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
}

export async function PATCH(request: Request, { params }: Context) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });

  const { slug } = await params;
  const existing = await getModelRow(slug);
  if (!existing) return Response.json({ error: "Không tìm thấy mô hình AI." }, { status: 404 });

  const payload = readPayload(await request.json().catch(() => null));
  if (!payload) return Response.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 });
  const parsed = parseModelWrite(payload);
  if (parsed.error !== null || !parsed.value) {
    return Response.json({ error: parsed.error ?? "Dữ liệu mô hình chưa hợp lệ." }, { status: 400 });
  }

  try {
    const [row] = await db
      .update(aiModels)
      .set({ ...parsed.value, updatedAt: new Date() })
      .where(eq(aiModels.slug, slug))
      .returning();
    return Response.json({ model: toCatalogModel(row) });
  } catch (error) {
    console.error("Không sửa được mô hình AI:", error);
    return Response.json({ error: "Không lưu được thay đổi. Vui lòng thử lại." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: Context) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });

  const { slug } = await params;
  const [row] = await db.delete(aiModels).where(eq(aiModels.slug, slug)).returning({ slug: aiModels.slug });
  if (!row) return Response.json({ error: "Không tìm thấy mô hình AI." }, { status: 404 });
  return Response.json({ ok: true, slug: row.slug });
}
