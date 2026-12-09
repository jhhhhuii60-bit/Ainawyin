import { NextResponse } from "next/server";
import { USER_COOKIE, userCookieOptions } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(USER_COOKIE, "", userCookieOptions(0));
  return response;
}
