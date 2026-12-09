"use client";

import { useEffect, useRef, useState } from "react";

/** Biểu tượng (favicon) của trang; nếu không tải được thì hiện chữ viết tắt. */
export function ToolLogo({ name, domain }: { name: string; domain: string }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const initials = name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "AI";

  // Ảnh có thể lỗi trước khi React gắn sự kiện (lúc hydrate) — kiểm tra lại khi vừa gắn.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  return (
    <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white text-sm font-bold text-zinc-900 shadow-sm">
      {failed ? (
        <span aria-hidden>{initials}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={imgRef}
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
          alt=""
          width={28}
          height={28}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-7 w-7 object-contain"
        />
      )}
    </div>
  );
}
