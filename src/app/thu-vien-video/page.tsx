import type { Metadata } from "next";
import { GalleryPage } from "@/components/media/gallery-page";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Thư viện video",
  description: "Xem video trực tiếp, tải về và bình luận. Gửi video để quản trị viên duyệt.",
};

export default function VideoGalleryPage() {
  return <GalleryPage kind="video" />;
}
