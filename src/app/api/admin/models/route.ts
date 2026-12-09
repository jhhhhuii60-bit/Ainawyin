import { db } from "@/db";
import { aiModels } from "@/db/schema";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { ensureCatalogSeeded, getCatalogModels, toCatalogModel } from "@/lib/catalog";
import { parseModelWrite, readPayload, slugify } from "@/lib/catalog-validation";

export const dynamic = "force-dynamic";

function notAuthorized() {
  return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
}

export async function GET(request: Request) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  const models = await getCatalogModels();
  return Response.json({ models });
}

export async function POST(request: Request) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  await ensureCatalogSeeded();

  const payload = readPayload(await request.json().catch(() => null));
  if (!payload) return Response.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 });
  const parsed = parseModelWrite(payload);
  if (parsed.error !== null || !parsed.value) {
    return Response.json({ error: parsed.error ?? "Dữ liệu mô hình chưa hợp lệ." }, { status: 400 });
  }
  const model = parsed.value;
  const requestedSlug = typeof payload.slug === "string" ? payload.slug : "";
  const slug = slugify(requestedSlug || model.name);
  if (!slug) return Response.json({ error: "Không tạo được đường dẫn ngắn từ tên mô hình." }, { status: 400 });

  try {
    const [row] = await db
      .insert(aiModels)
      .values({ slug, ...model, updatedAt: new Date() })
      .onConflictDoNothing({ target: aiModels.slug })
      .returning();
    if (!row) return Response.json({ error: "Đường dẫn này đã tồn tại. Hãy đổi tên hoặc slug." }, { status: 409 });
    return Response.json({ model: toCatalogModel(row) }, { status: 201 });
  } catch (error) {
    console.error("Không thêm được mô hình AI:", error);
    return Response.json({ error: "Không lưu được mô hình. Vui lòng thử lại." }, { status: 500 });
  }
}
