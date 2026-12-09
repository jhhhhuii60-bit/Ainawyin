import type { Metadata, Viewport } from "next";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminPanel } from "@/components/admin/admin-panel";
import { adminPasswordConfigured, adminSetupMessage, isAdminPageRequest } from "@/lib/admin-auth";
import { googleOAuthConfigured } from "@/lib/user-auth";
import { getAdminCatalog } from "@/lib/catalog";
import { getSiteContent } from "@/lib/site-settings";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `Quản lý · ${SITE.name}`,
  description: "Khu vực quản trị riêng tư dành cho chủ sở hữu AiNawyin.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#07070c",
  colorScheme: "dark",
};

export default async function AdminPage() {
  const configured = adminPasswordConfigured();
  if (!configured) {
    return <AdminLogin configured={false} setupMessage={adminSetupMessage()} googleConfigured={googleOAuthConfigured()} />;
  }

  const authenticated = await isAdminPageRequest();
  if (!authenticated) return <AdminLogin configured googleConfigured={googleOAuthConfigured()} />;

  const [catalog, content] = await Promise.all([getAdminCatalog(), getSiteContent()]);
  return (
    <AdminPanel
      initialTools={catalog.tools}
      initialModels={catalog.models}
      initialContent={content}
    />
  );
}
