import { NextResponse } from "next/server";
import { OAUTH_STATE_COOKIE, createOAuthState, googleOAuthConfigured, requestOrigin } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

/** Bắt đầu đăng nhập bằng Google (OAuth 2.0 Authorization Code). */
export async function GET(request: Request) {
  const origin = requestOrigin(request);
  if (!googleOAuthConfigured()) {
    return NextResponse.redirect(new URL("/?google=chua-cau-hinh", origin));
  }

  const state = createOAuthState();
  const redirectUri = `${origin}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID as string,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    access_type: "online",
    prompt: "select_account",
  });

  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
  // sameSite lax để cookie còn gửi khi Google chuyển hướng quay lại trang.
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return response;
}
