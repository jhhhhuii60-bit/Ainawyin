import { sql } from "drizzle-orm";
import { db } from "@/db";
import { toolStats } from "@/db/schema";
import { ensureCatalogSeeded, getToolRow } from "@/lib/catalog";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

type ToolRouteContext = { params: Promise<{ slug: string }> };

/** Ghi nhận một lượt truy cập khi người xem bấm "Truy cập" (gửi qua navigator.sendBeacon). */
export async function POST(req: Request, { params }: ToolRouteContext) {
  const { slug } = await params;
  await ensureCatalogSeeded();
  if (!(await getToolRow(slug))) {
    return Response.json({ error: "Không tìm thấy công cụ." }, { status: 404 });
  }

  // Mỗi IP chỉ được tính tối đa 3 lượt / phút cho mỗi công cụ để số liệu không bị thổi phồng.
  if (rateLimit(`visit:${clientKey(req)}:${slug}`, 3, 60_000)) {
    await db
      .insert(toolStats)
      .values({ slug, visits: 1 })
      .onConflictDoUpdate({
        target: toolStats.slug,
        set: { visits: sql`${toolStats.visits} + 1`, updatedAt: new Date() },
      });
  }

  return new Response(null, { status: 204 });
}
