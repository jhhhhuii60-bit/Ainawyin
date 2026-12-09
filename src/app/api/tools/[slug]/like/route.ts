import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { toolStats } from "@/db/schema";
import { ensureCatalogSeeded, getToolRow } from "@/lib/catalog";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

type ToolRouteContext = { params: Promise<{ slug: string }> };

/** Thích / bỏ thích một công cụ. Body: { liked: boolean } */
export async function POST(req: Request, { params }: ToolRouteContext) {
  const { slug } = await params;
  await ensureCatalogSeeded();
  if (!(await getToolRow(slug))) {
    return Response.json({ error: "Không tìm thấy công cụ." }, { status: 404 });
  }
  if (!rateLimit(`like:${clientKey(req)}`, 60, 60_000)) {
    return Response.json({ error: "Bạn thao tác quá nhanh, vui lòng thử lại sau." }, { status: 429 });
  }

  const body = (await req.json().catch(() => null)) as { liked?: unknown } | null;
  if (typeof body?.liked !== "boolean") {
    return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });
  }

  const now = new Date();
  const [row] = body.liked
    ? await db
        .insert(toolStats)
        .values({ slug, likes: 1, updatedAt: now })
        .onConflictDoUpdate({
          target: toolStats.slug,
          set: { likes: sql`${toolStats.likes} + 1`, updatedAt: now },
        })
        .returning({ likes: toolStats.likes, visits: toolStats.visits })
    : await db
        .update(toolStats)
        .set({ likes: sql`greatest(${toolStats.likes} - 1, 0)`, updatedAt: now })
        .where(eq(toolStats.slug, slug))
        .returning({ likes: toolStats.likes, visits: toolStats.visits });

  return Response.json(row ?? { likes: 0, visits: 0 });
}
