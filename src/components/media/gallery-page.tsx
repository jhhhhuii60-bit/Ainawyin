import { Clock, Images, Video } from "lucide-react";
import { isAdminPageRequest } from "@/lib/admin-auth";
import { listMedia, type MediaItem, type MediaKind } from "@/lib/media";
import { getCurrentUser } from "@/lib/user-auth";
import { SiteHeader } from "@/components/directory/site-header";
import { ImageGrid } from "./image-grid";
import { UploadPanel } from "./upload-panel";
import { VideoList } from "./video-list";
import { AdminActions } from "./admin-actions";

const COPY = {
  image: {
    path: "/thu-vien-anh",
    eyebrow: "Thư viện ảnh",
    title: "Ảnh Nawyin & cộng đồng",
    description: "Xem và tải về những bức ảnh được quản trị viên tuyển chọn. Bạn cũng có thể gửi ảnh để được duyệt.",
    empty: "Chưa có ảnh nào được đăng.",
  },
  video: {
    path: "/thu-vien-video",
    eyebrow: "Thư viện video",
    title: "Video xem trực tiếp",
    description: "Xem video ngay trên web, tải về và bình luận bên dưới mỗi video. Gửi video của bạn để quản trị viên duyệt.",
    empty: "Chưa có video nào được đăng.",
  },
} as const;

export async function GalleryPage({ kind }: { kind: MediaKind }) {
  const [items, user, isAdmin] = await Promise.all([listMedia(kind, "approved"), getCurrentUser(), isAdminPageRequest()]);
  const pending = isAdmin ? await listMedia(kind, "pending") : [];
  const copy = COPY[kind];
  const Icon = kind === "image" ? Images : Video;

  return (
    <div data-site-theme="dark" className="relative min-h-dvh overflow-x-clip bg-[#07070c] text-zinc-100 antialiased">
      <SiteHeader />
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 md:py-14">
        <header className="flex flex-col gap-3">
          <p className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-cyan-300 uppercase">
            <Icon className="h-4 w-4" aria-hidden />
            {copy.eyebrow}
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-white text-balance md:text-5xl">{copy.title}</h1>
          <p className="max-w-2xl leading-relaxed text-zinc-400 text-pretty">{copy.description}</p>
        </header>

        <UploadPanel kind={kind} isAdmin={isAdmin} loggedIn={Boolean(user)} returnPath={copy.path} />

        {isAdmin && pending.length > 0 && <PendingQueue items={pending} />}

        <section aria-label={`Danh sách ${kind === "image" ? "ảnh" : "video"}`}>
          {items.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center text-zinc-500">{copy.empty}</p>
          ) : kind === "image" ? (
            <ImageGrid items={items} isAdmin={isAdmin} />
          ) : (
            <VideoList items={items} isAdmin={isAdmin} loggedIn={Boolean(user)} returnPath={copy.path} />
          )}
        </section>
      </main>
    </div>
  );
}

function PendingQueue({ items }: { items: MediaItem[] }) {
  return (
    <section aria-labelledby="pending-title" className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.06] p-5 sm:p-6">
      <h2 id="pending-title" className="flex items-center gap-2 text-base font-bold text-amber-100">
        <Clock className="h-5 w-5" aria-hidden />
        Đang chờ duyệt ({items.length})
      </h2>
      <p className="mt-1 text-sm text-amber-100/70">Đặt tên rồi bấm “Duyệt” để đăng, hoặc “Từ chối” để xóa.</p>
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0b0b13]">
            {item.kind === "image" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.url} alt="Ảnh chờ duyệt" loading="lazy" className="aspect-video w-full bg-black object-contain" />
            ) : (
              <video src={item.url} controls preload="metadata" className="aspect-video w-full bg-black" aria-label="Video chờ duyệt" />
            )}
            <div className="flex flex-col gap-2 p-3">
              <p className="text-xs text-zinc-400">
                Gửi bởi <span className="font-semibold text-zinc-200">{item.submitterName || "Ẩn danh"}</span>
              </p>
              {item.note && <p className="text-sm text-zinc-300">{item.note}</p>}
              <AdminActions item={item} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
