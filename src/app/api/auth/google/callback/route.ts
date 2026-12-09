import { NextResponse } from "next/server";
import {
  OAUTH_STATE_COOKIE,
  USER_COOKIE,
  createUserSession,
  googleOAuthConfigured,
  requestOrigin,
  upsertGoogleUser,
  userCookieOptions,
} from "@/lib/user-auth";

export const dynamic = "force-dynamic";

type GoogleProfile = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  error_description?: string;
};

export async function GET(request: Request) {
  const origin = requestOrigin(request);
  const url = new URL(request.url);
  const fail = (reason: string) => NextResponse.redirect(new URL(`/?google=${reason}`, origin));

  if (!googleOAuthConfigured()) return fail("chua-cau-hinh");
  if (url.searchParams.get("error")) return fail("tu-choi");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${OAUTH_STATE_COOKIE}=`))
    ?.slice(OAUTH_STATE_COOKIE.length + 1);

  if (!code || !state || !cookieState || state !== decodeURIComponent(cookieState)) {
    return fail("phien-khong-hop-le");
  }

  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID as string,
        client_secret: process.env.GOOGLE_CLIENT_SECRET as string,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const token = (await tokenResponse.json().catch(() => null)) as { access_token?: string } | null;
    if (!tokenResponse.ok || !token?.access_token) return fail("khong-lay-duoc-token");

    const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });
    const profile = (await profileResponse.json().catch(() => null)) as GoogleProfile | null;
    if (!profileResponse.ok || !profile?.sub || !profile.email) return fail("khong-lay-duoc-thong-tin");

    const userId = await upsertGoogleUser({
      sub: profile.sub,
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
    });

    const response = NextResponse.redirect(new URL("/?google=dang-nhap-thanh-cong", origin));
    response.cookies.set(USER_COOKIE, createUserSession(userId), userCookieOptions());
    response.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Đăng nhập Google thất bại:", error);
    return fail("loi-may-chu");
  }
}
