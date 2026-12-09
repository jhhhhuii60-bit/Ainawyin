import type { Metadata } from "next";
import { GalleryPage } from "@/components/media/gallery-page";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Thư viện ảnh",
  description: "Xem và tải xuống ảnh trong thư viện của Nawyin. Gửi ảnh để quản trị viên duyệt.",
};

export default function ImageGalleryPage() {
  return <GalleryPage kind="image" />;
}
