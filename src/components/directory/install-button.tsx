"use client";

import { Download } from "lucide-react";
import { useInstallPrompt } from "@/components/pwa/use-install-prompt";

/** Nút cài trang web như ứng dụng (PWA) — chỉ hiện khi trình duyệt hỗ trợ. */
export function InstallButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void install()}
      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-medium text-white transition hover:bg-white/[0.12]"
    >
      <Download className="h-4 w-4" />
      <span className="hidden sm:inline">Cài ứng dụng</span>
      <span className="sr-only sm:hidden">Cài ứng dụng</span>
    </button>
  );
}
