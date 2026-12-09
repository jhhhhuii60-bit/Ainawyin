"use client";

import { useRef, useState } from "react";
import { Download, X } from "lucide-react";
import type { MediaItem } from "@/lib/media";
import { AdminActions } from "./admin-actions";

export function downloadHref(url: string) {
  return `${url}${url.includes("?") ? "&" : "?"}download=1`;
}

export function ImageGrid({ items, isAdmin }: { items: MediaItem[]; isAdmin: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<MediaItem | null>(null);

  function open(item: MediaItem) {
    setActive(item);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            <button
              type="button"
              onClick={() => open(item)}
              className="relative block aspect-square overflow-hidden bg-black/40 focus-visible:outline-2 focus-visible:outline-fuchsia-400"
              aria-label={`Xem ảnh lớn: ${item.title || "Ảnh chưa đặt tên"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt={item.title || "Ảnh trong thư viện"} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" />
            </button>
            <div className="flex flex-1 flex-col gap-2 p-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="line-clamp-2 text-sm font-semibold text-white text-pretty">{item.title || "Chưa đặt tên"}</h3>
                <a
                  href={downloadHref(item.url)}
                  download
                  aria-label={`Tải xuống ${item.title || "ảnh"}`}
                  title="Tải xuống"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                >
                  <Download className="h-4 w-4" aria-hidden />
                </a>
              </div>
              {isAdmin && <AdminActions item={item} />}
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        onClose={() => setActive(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        aria-label={active?.title || "Xem ảnh"}
        className="m-auto max-h-[92vh] w-[min(96vw,64rem)] overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e17] p-0 text-zinc-100 backdrop:bg-black/85"
      >
        {active && (
          <div className="flex max-h-[92vh] flex-col">
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <p className="min-w-0 flex-1 truncate text-sm font-semibold text-white">{active.title || "Chưa đặt tên"}</p>
              <a
                href={downloadHref(active.url)}
                download
                className="inline-flex items-center gap-1.5 rounded-lg bg-linear-to-r from-violet-500 to-fuchsia-500 px-3 py-1.5 text-sm font-bold text-white hover:brightness-110"
              >
                <Download className="h-4 w-4" aria-hidden />
                Tải xuống
              </a>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Đóng"
                className="grid h-8 w-8 place-items-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid min-h-0 flex-1 place-items-center bg-black/50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={active.url} alt={active.title || "Ảnh trong thư viện"} className="max-h-[80vh] w-auto max-w-full object-contain" />
            </div>
            {active.note && <p className="border-t border-white/10 px-4 py-3 text-sm leading-relaxed text-zinc-400">{active.note}</p>}
          </div>
        )}
      </dialog>
    </>
  );
}
