// Tiện ích phía trình duyệt: mã thiết bị, gọi API và chuyển lỗi thành thông báo dễ hiểu.

const CLIENT_ID_KEY = "arena-chat:client-id";

/** Mã ngẫu nhiên; dự phòng khi trình duyệt chưa có crypto.randomUUID (ví dụ HTTP không an toàn). */
export function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Mã thiết bị ẩn danh, lưu trong localStorage để nhận diện lịch sử của trình duyệt này. */
export function getClientId(): string {
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const created = newId();
    window.localStorage.setItem(CLIENT_ID_KEY, created);
    return created;
  } catch {
    return newId();
  }
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(
  path: string,
  clientId: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("x-client-id", clientId);
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, { ...init, headers });
  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data as { error?: string } | null)?.error;
    throw new ApiError(message ?? `Lỗi máy chủ (${response.status}).`, response.status);
  }
  return data as T;
}

export function describeError(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof SyntaxError) return fallback;
  if (error instanceof TypeError) {
    return "Không kết nối được máy chủ. Hãy kiểm tra mạng và thử lại.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
