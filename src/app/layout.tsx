import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import type { ReactNode } from "react";
import { RegisterServiceWorker } from "@/components/pwa/register-sw";
import { SITE } from "@/lib/site";
import "./globals.css";

// Be Vietnam Pro được thiết kế cho tiếng Việt nên dấu hiển thị rõ ràng, cân đối.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} – ${SITE.tagline} | ${SITE.owner.name}`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.owner.name }],
  creator: SITE.owner.name,
  publisher: SITE.owner.name,
  keywords: [
    "AI miễn phí",
    "AI tạo video",
    "AI tạo code",
    "AI tạo hình ảnh",
    "công cụ AI",
    "trang AI free",
    SITE.owner.name,
  ],
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE.name,
    title: `${SITE.name} – ${SITE.tagline}`,
    description: SITE.description,
  },
  appleWebApp: {
    capable: true,
    title: SITE.shortName,
    statusBarStyle: "black",
  },
  formatDetection: { telephone: false },
  icons: {
    icon: [
      { url: "/images/nawyin-avatar.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="bg-zinc-50 font-sans text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100">
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
