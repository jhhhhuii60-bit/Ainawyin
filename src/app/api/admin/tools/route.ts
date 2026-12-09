import { eq } from "drizzle-orm";
import { db } from "@/db";
import { aiTools } from "@/db/schema";
import { isAdminApiRequest, hasTrustedSameOrigin } from "@/lib/admin-auth";
import { getCatalogTools, toCatalogTool, ensureCatalogSeeded } from "@/lib/catalog";
import { parseToolWrite, readPayload, slugify } from "@/lib/catalog-validation";

export const dynamic = "force-dynamic";

function notAuthorized() {
  return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
}

export async function GET(request: Request) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  const tools = await getCatalogTools();
  return Response.json({ tools });
}

export async function POST(request: Request) {
  if (!isAdminApiRequest(request)) return notAuthorized();
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  await ensureCatalogSeeded();

  const payload = readPayload(await request.json().catch(() => null));
  if (!payload) return Response.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 });
  const parsed = parseToolWrite(payload);
  if (parsed.error !== null || !parsed.value) {
    return Response.json({ error: parsed.error ?? "Dữ liệu công cụ chưa hợp lệ." }, { status: 400 });
  }
  const tool = parsed.value;

  const requestedSlug = typeof payload.slug === "string" ? payload.slug : "";
  const slug = slugify(requestedSlug || tool.name);
  if (!slug) return Response.json({ error: "Không tạo được đường dẫn ngắn từ tên công cụ." }, { status: 400 });

  try {
    const [row] = await db
      .insert(aiTools)
      .values({ slug, ...tool, updatedAt: new Date() })
      .onConflictDoNothing({ target: aiTools.slug })
      .returning();
    if (!row) return Response.json({ error: "Đường dẫn này đã tồn tại. Hãy đổi tên hoặc slug." }, { status: 409 });
    return Response.json({ tool: toCatalogTool(row) }, { status: 201 });
  } catch (error) {
    console.error("Không thêm được công cụ AI:", error);
    return Response.json({ error: "Không lưu được công cụ. Vui lòng thử lại." }, { status: 500 });
  }
}
