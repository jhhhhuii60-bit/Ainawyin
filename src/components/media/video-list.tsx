"use client";

import { Download } from "lucide-react";
import type { MediaItem } from "@/lib/media";
import { AdminActions } from "./admin-actions";
import { downloadHref } from "./image-grid";
import { VideoComments } from "./video-comments";

type Props = { items: MediaItem[]; isAdmin: boolean; loggedIn: boolean; returnPath: string };

export function VideoList({ items, isAdmin, loggedIn, returnPath }: Props) {
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
          <video src={item.url} controls preload="metadata" playsInline className="aspect-video w-full bg-black" aria-label={item.title || "Video trong thư viện"}>
            Trình duyệt của bạn không hỗ trợ phát video.
          </video>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-white text-pretty">{item.title || "Chưa đặt tên"}</h3>
                {item.note && <p className="mt-1 text-sm leading-relaxed text-zinc-400">{item.note}</p>}
              </div>
              <a
                href={downloadHref(item.url)}
                download
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-sm font-semibold text-zinc-200 hover:bg-white/10 hover:text-white"
              >
                <Download className="h-4 w-4" aria-hidden />
                Tải
              </a>
            </div>
            {isAdmin && <AdminActions item={item} />}
            <VideoComments videoId={item.id} isAdmin={isAdmin} loggedIn={loggedIn} returnPath={returnPath} />
          </div>
        </li>
      ))}
    </ul>
  );
}
