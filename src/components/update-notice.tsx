"use client";

import { useEffect, useRef } from "react";
import { Images, MessageSquare, ShieldCheck, UserPlus, Video, X } from "lucide-react";

const SEEN_KEY = "ainawyin_update_1_1_seen";

const FEATURES = [
  { icon: Images, text: "Thư viện ảnh: xem, tải ảnh về máy, mỗi ảnh có tên riêng." },
  { icon: Video, text: "Thư viện video: xem trực tiếp trên web, tải về, không giới hạn dung lượng." },
  { icon: MessageSquare, text: "Bình luận bên dưới mỗi video." },
  { icon: ShieldCheck, text: "Ai cũng có thể gửi ảnh/video — quản trị viên duyệt trước khi đăng." },
  { icon: UserPlus, text: "Tài khoản riêng: đăng ký bằng tên đăng nhập, email và mật khẩu." },
];

/** Thông báo "Update 1.1" hiện một lần cho mỗi trình duyệt. */
export function UpdateNotice({ loggedIn }: { loggedIn: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return;
    }
    dialogRef.current?.showModal();
  }, []);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, "1");
    } catch {}
    dialogRef.current?.close();
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={close}
      aria-labelledby="update-title"
      className="m-auto w-[min(92vw,30rem)] rounded-3xl border border-white/10 bg-[#0e0e17] p-0 text-zinc-100 shadow-2xl shadow-fuchsia-500/10 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={close}
          aria-label="Đóng thông báo"
          className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="inline-flex rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-bold tracking-widest text-fuchsia-200 uppercase">
          Update 1.1
        </p>
        <h2 id="update-title" className="mt-4 text-2xl font-extrabold tracking-tight text-white text-balance">
          Có gì mới trên AiNawyin?
        </h2>
        <ul className="mt-5 flex flex-col gap-3">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-sm leading-relaxed text-zinc-300">
              <Icon className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-2">
          {!loggedIn && (
            <a
              href="/dang-ky"
              onClick={close}
              className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-500 to-fuchsia-500 px-4 py-2.5 text-sm font-bold text-white hover:brightness-110"
            >
              <UserPlus className="h-4 w-4" aria-hidden />
              Đăng ký tài khoản
            </a>
          )}
          <a
            href="/thu-vien-anh"
            onClick={close}
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-zinc-100 hover:bg-white/10"
          >
            Xem thư viện
          </a>
          <button type="button" onClick={close} className="ml-auto rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-400 hover:text-white">
            Để sau
          </button>
        </div>
      </div>
    </dialog>
  );
}
