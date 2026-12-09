import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminCookieOptions,
  adminPasswordConfigured,
  createAdminSession,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { clientKey, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!rateLimit(`admin-login:${clientKey(request)}`, 8, 15 * 60_000)) {
    return Response.json({ error: "Quá nhiều lần thử. Vui lòng chờ 15 phút rồi thử lại." }, { status: 429 });
  }

  if (!adminPasswordConfigured()) {
    return Response.json(
      { error: "Chưa cấu hình mật khẩu quản trị. Hãy đặt ADMIN_PASSWORD (tối thiểu 12 ký tự) trong môi trường máy chủ." },
      { status: 503 },
    );
  }

  const body = (await request.json().catch(() => null)) as { password?: unknown } | null;
  const password = typeof body?.password === "string" ? body.password : "";
  if (!verifyAdminPassword(password)) {
    return Response.json({ error: "Mật khẩu chưa chính xác." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminSession(), adminCookieOptions());
  return response;
}
