import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { getSiteContent, saveSiteContent, type SiteContent } from "@/lib/site-settings";
import { parseLines } from "@/lib/catalog-validation";

export const dynamic = "force-dynamic";

type Payload = Record<string, unknown>;

function text(value: unknown, label: string, max: number, min = 1) {
  const raw = typeof value === "string" ? value.trim() : "";
  if (raw.length < min) return { error: `${label} cần ít nhất ${min} ký tự.` };
  if (raw.length > max) return { error: `${label} tối đa ${max} ký tự.` };
  return { value: raw };
}

export async function GET(request: Request) {
  if (!isAdminApiRequest(request)) {
    return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
  }
  return Response.json({ content: await getSiteContent() });
}

export async function PATCH(request: Request) {
  if (!isAdminApiRequest(request)) {
    return Response.json({ error: "Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại." }, { status: 401 });
  }
  if (!hasTrustedSameOrigin(request)) return Response.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });

  const body = (await request.json().catch(() => null)) as Payload | null;
  if (!body) return Response.json({ error: "Dữ liệu gửi lên chưa hợp lệ." }, { status: 400 });

  const siteName = text(body.siteName, "Tên trang", 60);
  const tagline = text(body.tagline, "Khẩu hiệu", 160);
  const description = text(body.description, "Mô tả", 400);
  const ownerName = text(body.ownerName, "Tên chủ sở hữu", 60);
  const avatarUrl = typeof body.avatarUrl === "string" ? body.avatarUrl.trim() : "";
  const videoPros = parseLines(body.videoPros, "Ưu điểm");
  const videoCons = parseLines(body.videoCons, "Nhược điểm");

  for (const result of [siteName, tagline, description, ownerName, videoPros, videoCons]) {
    if (result.error) return Response.json({ error: result.error }, { status: 400 });
  }
  if (avatarUrl && !/^\/[^\s]*$|^https?:\/\//i.test(avatarUrl)) {
    return Response.json({ error: "Ảnh đại diện cần là đường dẫn nội bộ (/images/…) hoặc https://." }, { status: 400 });
  }

  const input: Partial<SiteContent> = {
    siteName: siteName.value ?? "",
    tagline: tagline.value ?? "",
    description: description.value ?? "",
    ownerName: ownerName.value ?? "",
    videoPros: videoPros.value ?? [],
    videoCons: videoCons.value ?? [],
  };
  if (avatarUrl) input.avatarUrl = avatarUrl;

  const content = await saveSiteContent(input);
  return Response.json({ content });
}
