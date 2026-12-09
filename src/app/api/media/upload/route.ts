import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { hasTrustedSameOrigin, isAdminApiRequest } from "@/lib/admin-auth";
import { isMediaKind } from "@/lib/media";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { USER_COOKIE, verifyUserSession } from "@/lib/user-auth";

export const dynamic = "force-dynamic";

function userIdFromRequest(request: Request) {
  const raw = request.headers.get("cookie") ?? "";
  const part = raw.split(";").map((item) => item.trim()).find((item) => item.startsWith(`${USER_COOKIE}=`));
  if (!part) return null;
  try {
    return verifyUserSession(decodeURIComponent(part.slice(USER_COOKIE.length + 1)));
  } catch {
    return null;
  }
}

/** Cấp token tải trực tiếp lên Blob (multipart), không giới hạn dung lượng hay thời lượng. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return NextResponse.json({ error: "Yêu cầu không hợp lệ." }, { status: 400 });

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const admin = isAdminApiRequest(request);
        const userId = userIdFromRequest(request);
        if (!admin && !userId) throw new Error("Bạn cần đăng nhập để gửi tệp.");
        if (!hasTrustedSameOrigin(request)) throw new Error("Yêu cầu không hợp lệ.");
        if (!admin && !rateLimit(`media-upload:${userId}:${clientKey(request)}`, 20, 60 * 60_000)) {
          throw new Error("Bạn đã gửi quá nhiều tệp, vui lòng thử lại sau.");
        }

        const kind = clientPayload;
        if (!isMediaKind(kind)) throw new Error("Loại tệp không hợp lệ.");
        const name = pathname.slice(`media/${kind}/`.length);
        if (!pathname.startsWith(`media/${kind}/`) || !/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,149}$/.test(name)) {
          throw new Error("Tên tệp không hợp lệ.");
        }

        return {
          allowedContentTypes: kind === "image" ? ["image/*"] : ["video/*"],
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ kind, userId, admin }),
        };
      },
      onUploadCompleted: async () => {
        // Bản ghi được tạo qua POST /api/media sau khi tải lên xong.
      },
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Tải lên thất bại." }, { status: 400 });
  }
}
