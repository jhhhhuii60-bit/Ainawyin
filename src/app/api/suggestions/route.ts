import { db } from "@/db";
import { toolSuggestions } from "@/db/schema";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const CATEGORY_VALUES = new Set(["video", "code", "image", "other"]);

function readString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function normalizeUrl(raw: string): string | null {
  if (!raw || raw.length > 300) return null;
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Nhận đề xuất công cụ AI mới từ người xem và lưu vào PostgreSQL cho chủ sở hữu xem xét. */
export async function POST(req: Request) {
  if (!rateLimit(`suggest:${clientKey(req)}`, 5, 10 * 60_000)) {
    return Response.json(
      { error: "Bạn đã gửi quá nhiều đề xuất. Vui lòng thử lại sau ít phút." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return Response.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  // Trường bẫy chống spam: người dùng thật không nhìn thấy và không điền trường này.
  if (readString(body.website)) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const name = readString(body.name);
  const url = normalizeUrl(readString(body.url));
  const category = readString(body.category) || "other";
  const note = readString(body.note);

  if (name.length < 2 || name.length > 80) {
    return Response.json({ error: "Tên công cụ cần từ 2 đến 80 ký tự." }, { status: 400 });
  }
  if (!url) {
    return Response.json(
      { error: "Đường dẫn không hợp lệ. Ví dụ đúng: https://example.com" },
      { status: 400 },
    );
  }
  if (!CATEGORY_VALUES.has(category)) {
    return Response.json({ error: "Danh mục không hợp lệ." }, { status: 400 });
  }
  if (note.length > 500) {
    return Response.json({ error: "Ghi chú tối đa 500 ký tự." }, { status: 400 });
  }

  await db.insert(toolSuggestions).values({ name, url, category, note });
  return Response.json({ ok: true }, { status: 201 });
}
