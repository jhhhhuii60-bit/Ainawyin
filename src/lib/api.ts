// Tiện ích dùng chung cho các Route Handler phía server.

export const CLIENT_ID_HEADER = "x-client-id";
export const MISSING_CLIENT_ID_MESSAGE = "Thiếu mã thiết bị. Hãy tải lại trang và thử lại.";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

/**
 * Mã thiết bị ẩn danh do trình duyệt tạo và gửi qua header `x-client-id`.
 * Dùng để tách lịch sử trò chuyện theo từng thiết bị (đây không phải đăng nhập).
 */
export function getOwnerId(req: Request): string | null {
  const id = req.headers.get(CLIENT_ID_HEADER)?.trim() ?? "";
  return id.length >= 8 && id.length <= 128 ? id : null;
}

export function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}
