import { NextResponse } from "next/server";
import { hasTrustedSameOrigin } from "@/lib/admin-auth";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { USER_COOKIE, createUserSession, loginPasswordUser, userCookieOptions } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!hasTrustedSameOrigin(request)) {
    return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 403 });
  }
  if (!rateLimit(`login:${clientKey(request)}`, 10, 10 * 60_000)) {
    return NextResponse.json({ error: "Bạn thử đăng nhập quá nhiều lần, vui lòng đợi vài phút." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const result = await loginPasswordUser({ identifier: body?.identifier, password: body?.password });
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });

  const response = NextResponse.json({ ok: true });
  response.cookies.set(USER_COOKIE, createUserSession(result.userId), userCookieOptions());
  return response;
}
