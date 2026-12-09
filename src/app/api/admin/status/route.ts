import { adminPasswordConfigured, isAdminApiRequest } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return Response.json({ configured: adminPasswordConfigured(), authenticated: isAdminApiRequest(request) });
}
