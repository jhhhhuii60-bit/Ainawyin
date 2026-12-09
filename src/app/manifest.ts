import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Web App Manifest: cho phép cài AiNawyin lên điện thoại/máy tính như một ứng dụng.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE.name} – ${SITE.owner.name}`,
    short_name: SITE.shortName,
    description: SITE.description,
    lang: "vi",
    dir: "ltr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#07070c",
    theme_color: "#07070c",
    categories: ["productivity", "utilities", "education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "AI tạo video",
        short_name: "Tạo video",
        url: "/#ai-tao-video",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "AI tạo code",
        short_name: "Tạo code",
        url: "/#ai-tao-code",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "AI tạo hình ảnh",
        short_name: "Tạo ảnh",
        url: "/#ai-tao-hinh-anh",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
      },
    ],
  };
}
