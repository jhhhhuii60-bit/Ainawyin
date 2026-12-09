import { createHmac, createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, or } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";

export const USER_COOKIE = "ainawyin_user";
export const OAUTH_STATE_COOKIE = "ainawyin_oauth_state";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
};

export function googleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || process.env.GOOGLE_CLIENT_SECRET || "ainawyin-dev-secret";
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(`ainawyin-user:${value}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

export function createUserSession(userId: string) {
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp: expires })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyUserSession(token: string | undefined | null): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot < 1) return null;
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  if (!safeEqual(signature, sign(payload))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { uid?: unknown; exp?: unknown };
    if (typeof data.uid !== "string" || typeof data.exp !== "number") return null;
    if (data.exp < Math.floor(Date.now() / 1000)) return null;
    return data.uid;
  } catch {
    return null;
  }
}

export function userCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export function createOAuthState() {
  return randomBytes(24).toString("base64url");
}

/** Người dùng Google hiện tại, nếu đã đăng nhập bằng cookie hợp lệ. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const userId = verifyUserSession(cookieStore.get(USER_COOKIE)?.value);
    if (!userId) return null;
    const [row] = await db
      .select({ id: users.id, name: users.name, email: users.email, avatarUrl: users.avatarUrl })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return row ?? null;
  } catch {
    return null;
  }
}

export async function upsertGoogleUser(profile: {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}): Promise<string> {
  const values = {
    provider: "google",
    providerAccountId: profile.sub,
    email: profile.email,
    name: profile.name?.trim() || profile.email.split("@")[0] || "Người dùng Google",
    avatarUrl: profile.picture ?? null,
    lastLoginAt: new Date(),
  };

  const [row] = await db
    .insert(users)
    .values(values)
    .onConflictDoUpdate({
      target: [users.provider, users.providerAccountId],
      set: { email: values.email, name: values.name, avatarUrl: values.avatarUrl, lastLoginAt: values.lastLoginAt },
    })
    .returning({ id: users.id });

  return row.id;
}

export const USERNAME_PATTERN = /^[a-zA-Z0-9_.]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type AuthResult = { ok: true; userId: string } | { ok: false; error: string; status: number };

/** Tạo tài khoản bằng tên đăng nhập, email và mật khẩu. */
export async function registerPasswordUser(input: { username: unknown; email: unknown; password: unknown }): Promise<AuthResult> {
  const username = typeof input.username === "string" ? input.username.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";

  if (!USERNAME_PATTERN.test(username)) {
    return { ok: false, status: 400, error: "Tên đăng nhập gồm 3–30 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới." };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { ok: false, status: 400, error: "Email không hợp lệ." };
  }
  if (password.length < 6 || password.length > 200) {
    return { ok: false, status: 400, error: "Mật khẩu cần dài ít nhất 6 ký tự." };
  }

  const usernameKey = username.toLowerCase();
  const existing = await db
    .select({ username: users.username, email: users.email })
    .from(users)
    .where(or(eq(users.username, usernameKey), and(eq(users.provider, "password"), eq(users.email, email))))
    .limit(2);
  if (existing.some((row) => row.username === usernameKey)) {
    return { ok: false, status: 409, error: "Tên đăng nhập đã có người dùng." };
  }
  if (existing.length > 0) {
    return { ok: false, status: 409, error: "Email này đã được đăng ký." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const [row] = await db
      .insert(users)
      .values({
        provider: "password",
        providerAccountId: usernameKey,
        username: usernameKey,
        email,
        name: username,
        passwordHash,
      })
      .returning({ id: users.id });
    return { ok: true, userId: row.id };
  } catch {
    return { ok: false, status: 409, error: "Tên đăng nhập hoặc email đã được sử dụng." };
  }
}

/** Đăng nhập bằng tên đăng nhập (hoặc email) và mật khẩu. */
export async function loginPasswordUser(input: { identifier: unknown; password: unknown }): Promise<AuthResult> {
  const identifier = typeof input.identifier === "string" ? input.identifier.trim().toLowerCase() : "";
  const password = typeof input.password === "string" ? input.password : "";
  const invalid: AuthResult = { ok: false, status: 401, error: "Sai tên đăng nhập hoặc mật khẩu." };
  if (!identifier || !password || identifier.length > 254 || password.length > 200) return invalid;

  const [row] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(
      and(
        eq(users.provider, "password"),
        identifier.includes("@") ? eq(users.email, identifier) : eq(users.username, identifier),
      ),
    )
    .limit(1);
  if (!row?.passwordHash) return invalid;
  if (!(await bcrypt.compare(password, row.passwordHash))) return invalid;

  await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, row.id));
  return { ok: true, userId: row.id };
}

/** Địa chỉ gốc của trang (tôn trọng proxy) để tạo redirect URI chính xác. */
export function requestOrigin(request: Request) {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (host) {
    const proto = request.headers.get("x-forwarded-proto") ?? new URL(request.url).protocol.replace(":", "");
    return `${proto === "http" ? "http" : "https"}://${host.split(",")[0].trim()}`;
  }
  return new URL(request.url).origin;
}
