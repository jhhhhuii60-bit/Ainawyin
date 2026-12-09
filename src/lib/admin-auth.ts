import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "ainawyin_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 12;
const MIN_PASSWORD_LENGTH = 6;

type CookieOptions = {
  httpOnly: true;
  secure: boolean;
  sameSite: "strict";
  path: "/";
  maxAge: number;
};

export function adminPasswordConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= MIN_PASSWORD_LENGTH);
}

export function adminSetupMessage() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return "Chưa cấu hình ADMIN_PASSWORD. Hãy thêm mật khẩu quản trị vào biến môi trường của máy chủ.";
  return `ADMIN_PASSWORD cần dài ít nhất ${MIN_PASSWORD_LENGTH} ký tự. Hãy cập nhật biến môi trường rồi khởi động lại ứng dụng.`;
}

function signingSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
}

function signature(expires: string) {
  return createHmac("sha256", signingSecret()).update(`AiNawyin-admin:${expires}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const digestA = createHash("sha256").update(a).digest();
  const digestB = createHash("sha256").update(b).digest();
  return timingSafeEqual(digestA, digestB);
}

export function verifyAdminPassword(candidate: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!adminPasswordConfigured() || !expected) return false;
  return safeEqual(candidate, expected);
}

export function createAdminSession() {
  const expires = String(Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS);
  return `${expires}.${signature(expires)}`;
}

export function verifyAdminSession(token: string | undefined | null) {
  if (!token || !adminPasswordConfigured() || !signingSecret()) return false;
  const separator = token.indexOf(".");
  if (separator < 1) return false;
  const expires = token.slice(0, separator);
  const supplied = token.slice(separator + 1);
  if (!/^\d{10,}$/.test(expires) || !supplied) return false;
  if (Number(expires) <= Math.floor(Date.now() / 1000)) return false;
  return safeEqual(supplied, signature(expires));
}

export function adminCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export function expiredAdminCookieOptions(): CookieOptions {
  return { ...adminCookieOptions(), maxAge: 0 };
}

export function getAdminTokenFromRequest(request: Request) {
  const raw = request.headers.get("cookie") ?? "";
  const prefix = `${ADMIN_COOKIE}=`;
  const part = raw.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
  if (!part) return null;
  try {
    return decodeURIComponent(part.slice(prefix.length));
  } catch {
    return null;
  }
}

export function isAdminApiRequest(request: Request) {
  return verifyAdminSession(getAdminTokenFromRequest(request));
}

export async function isAdminPageRequest() {
  const cookieStore = await cookies();
  return verifyAdminSession(cookieStore.get(ADMIN_COOKIE)?.value);
}

export function hasTrustedSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.split(",")[0]?.trim().toLowerCase();
  } catch {
    return false;
  }
}
