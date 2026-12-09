"use client";

import { ArrowUpRight, Flame, Gift, Heart, Info, Star, ThumbsDown, ThumbsUp, Zap } from "lucide-react";
import { getDomain, PRICING_LABELS, type AiTool, type Pricing, type ToolStats } from "@/data/ai-tools";
import type { CategoryTheme } from "./category-theme";
import { ToolLogo } from "./tool-logo";

const PRICING_STYLES: Record<Pricing, string> = {
  free: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  freemium: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  "open-source": "border-sky-400/30 bg-sky-400/10 text-sky-300",
};

type ToolCardProps = {
  tool: AiTool;
  theme: CategoryTheme;
  stats?: ToolStats;
  liked: boolean;
  onToggleLike: (slug: string) => void;
  onVisit: (slug: string) => void;
};

export function ToolCard({ tool, theme, stats, liked, onToggleLike, onVisit }: ToolCardProps) {
  const domain = getDomain(tool.url);
  const likes = stats?.likes ?? 0;
  const visits = stats?.visits ?? 0;

  return (
    <article
      className={`group relative flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:bg-white/[0.05] hover:shadow-2xl ${theme.cardHover}`}
    >
      {tool.featured && (
        <span className="absolute -top-2.5 left-5 inline-flex items-center gap-1 rounded-full bg-linear-to-r from-amber-300 to-orange-400 px-2.5 py-0.5 text-[11px] font-bold text-zinc-900 shadow-lg shadow-orange-500/20">
          <Star className="h-3 w-3 fill-current" aria-hidden />
          Nổi bật
        </span>
      )}

      <div className="flex items-start gap-3.5">
        <ToolLogo name={tool.name} domain={tool.iconDomain ?? domain} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug font-bold text-white">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onVisit(tool.slug)}
              aria-label={`Mở ${tool.name} (thẻ mới)`}
              className="rounded-sm outline-none transition hover:text-violet-200 focus-visible:underline"
            >
              {tool.name}
            </a>
          </h3>
          <p className="mt-0.5 truncate text-sm text-zinc-400">{tool.developer}</p>
        </div>
        <button
          type="button"
          onClick={() => onToggleLike(tool.slug)}
          aria-pressed={liked}
          aria-label={liked ? `Bỏ thích ${tool.name}` : `Thích ${tool.name}`}
          title={liked ? "Bỏ thích" : "Thích công cụ này"}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-sm transition ${
            liked
              ? "border-rose-400/40 bg-rose-500/15 text-rose-300"
              : "border-white/10 bg-white/[0.04] text-zinc-400 hover:border-rose-400/40 hover:text-rose-300"
          }`}
        >
          <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden />
          <span className="tabular-nums">{likes > 0 ? likes.toLocaleString("vi-VN") : "Thích"}</span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRICING_STYLES[tool.pricing]}`}>
          {PRICING_LABELS[tool.pricing]}
        </span>
        {tool.noSignup && (
          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-xs font-medium text-cyan-200">
            <Zap className="h-3 w-3" aria-hidden />
            Không cần đăng ký
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-zinc-300">{tool.description}</p>

      <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/25 p-3">
        <p className="flex gap-2 text-sm leading-relaxed">
          <Gift className={`mt-0.5 h-4 w-4 shrink-0 ${theme.text}`} aria-hidden />
          <span>
            <span className="font-semibold text-white">Gói miễn phí: </span>
            <span className="text-zinc-300">{tool.freeTier}</span>
          </span>
        </p>
        {tool.note && (
          <p className="mt-2 flex gap-2 text-xs leading-relaxed text-zinc-400">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>{tool.note}</span>
          </p>
        )}
      </div>

      {(tool.pros?.length ?? 0) > 0 || (tool.cons?.length ?? 0) > 0 ? (
        <div className="mt-4 grid gap-2">
          {(tool.pros?.length ?? 0) > 0 && (
            <details className="group/uc rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2" open>
              <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-emerald-200">
                <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> Ưu điểm
              </summary>
              <ul className="mt-1.5 space-y-1">
                {tool.pros?.map((point) => (
                  <li key={point} className="flex gap-1.5 text-xs leading-relaxed text-emerald-50/85">
                    <span aria-hidden className="text-emerald-300">+</span>{point}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {(tool.cons?.length ?? 0) > 0 && (
            <details className="rounded-xl border border-rose-400/20 bg-rose-400/[0.06] px-3 py-2">
              <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-rose-200">
                <ThumbsDown className="h-3.5 w-3.5" aria-hidden /> Nhược điểm
              </summary>
              <ul className="mt-1.5 space-y-1">
                {tool.cons?.map((point) => (
                  <li key={point} className="flex gap-1.5 text-xs leading-relaxed text-rose-50/85">
                    <span aria-hidden className="text-rose-300">−</span>{point}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      ) : null}

      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tính năng nổi bật">
        {tool.tags.map((tag) => (
          <li key={tag} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300">
            {tag}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-end justify-between gap-3 pt-5">
        <div className="min-w-0 text-xs text-zinc-500">
          <p className="truncate">{domain}</p>
          {visits > 0 && (
            <p className="mt-0.5 inline-flex items-center gap-1">
              <Flame className="h-3 w-3 text-orange-400" aria-hidden />
              {visits.toLocaleString("vi-VN")} lượt truy cập
            </p>
          )}
        </div>
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onVisit(tool.slug)}
          onAuxClick={(event) => {
            if (event.button === 1) onVisit(tool.slug);
          }}
          aria-label={`Truy cập ${tool.name} (mở trong thẻ mới)`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
        >
          Truy cập
          <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </a>
      </div>
    </article>
  );
}
