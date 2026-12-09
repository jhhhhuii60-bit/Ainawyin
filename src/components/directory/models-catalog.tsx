"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, CodeXml, ImageIcon, Layers3, Search, Sparkles, Video, X } from "lucide-react";
import { MODEL_TYPE_LABELS, MODEL_TYPE_OPTIONS, type AiModel, type AiModelType } from "@/data/ai-models";
import { getDomain } from "@/data/ai-tools";
import { ToolLogo } from "@/components/directory/tool-logo";

const TYPE_STYLES: Record<AiModelType, { icon: typeof Sparkles; tone: string; pill: string }> = {
  text: { icon: Sparkles, tone: "text-violet-300", pill: "border-violet-400/20 bg-violet-400/10 text-violet-200" },
  code: { icon: CodeXml, tone: "text-emerald-300", pill: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200" },
  image: { icon: ImageIcon, tone: "text-fuchsia-300", pill: "border-fuchsia-400/20 bg-fuchsia-400/10 text-fuchsia-200" },
  video: { icon: Video, tone: "text-rose-300", pill: "border-rose-400/20 bg-rose-400/10 text-rose-200" },
  multimodal: { icon: Layers3, tone: "text-cyan-300", pill: "border-cyan-400/20 bg-cyan-400/10 text-cyan-200" },
};

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
}

export function ModelsCatalog({ models }: { models: AiModel[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | AiModelType>("all");
  const filters = [
    { value: "all" as const, label: "Tất cả" },
    ...MODEL_TYPE_OPTIONS.map((option) => ({ value: option.value, label: option.label })),
  ];

  const visible = useMemo(() => {
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    return models.filter((model) => {
      if (filter !== "all" && model.type !== filter) return false;
      const text = normalize(
        [model.name, model.provider, model.description, model.freeTier, model.note ?? "", ...model.tags].join(" "),
      );
      return terms.every((term) => text.includes(term));
    });
  }, [filter, models, query]);

  return (
    <>
      <div className="sticky top-16 z-30 border-y border-white/[0.06] bg-[#07070c]/90 py-3 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <label className="relative block">
            <span className="sr-only">Tìm mô hình AI</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm mô hình hoặc nhà phát triển…"
              className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-10 pr-10 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa từ khóa"
                className="absolute right-2.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-0.5">
            {filters.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                  filter === item.value
                    ? "border-white bg-white text-zinc-900"
                    : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
        <p className="mb-5 text-sm text-zinc-500" aria-live="polite">
          Hiển thị <span className="font-semibold text-white">{visible.length}</span> / {models.length} mô hình
        </p>
        {visible.length ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((model) => {
              const style = TYPE_STYLES[model.type];
              const Icon = style.icon;
              return (
                <article
                  key={model.slug}
                  className="group flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-400/35 hover:bg-white/[0.05] hover:shadow-2xl hover:shadow-violet-500/10"
                >
                  {model.featured && (
                    <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-linear-to-r from-amber-300 to-orange-400 px-2.5 py-0.5 text-[11px] font-bold text-zinc-900">
                      <Sparkles className="h-3 w-3" aria-hidden /> Nổi bật
                    </span>
                  )}
                  <div className="flex items-center gap-3.5">
                    <ToolLogo name={model.name} domain={getDomain(model.url)} />
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate text-lg font-bold text-white">{model.name}</h2>
                      <p className="truncate text-sm text-zinc-400">{model.provider}</p>
                    </div>
                    <Icon className={`h-5 w-5 shrink-0 ${style.tone}`} aria-hidden />
                  </div>
                  <span className={`mt-4 w-fit rounded-full border px-2.5 py-1 text-xs font-medium ${style.pill}`}>
                    {MODEL_TYPE_LABELS[model.type]}
                  </span>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">{model.description}</p>
                  <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/25 p-3">
                    <p className="text-sm leading-relaxed">
                      <span className="font-semibold text-white">Miễn phí: </span>
                      <span className="text-zinc-300">{model.freeTier}</span>
                    </p>
                    {model.note && <p className="mt-2 text-xs leading-relaxed text-zinc-500">{model.note}</p>}
                  </div>
                  {model.tags.length > 0 && (
                    <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tính năng">
                      {model.tags.map((tag) => (
                        <li key={tag} className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-zinc-400">
                      {model.openSource ? "Mã nguồn mở" : "Dùng trực tuyến"}
                    </span>
                    <a
                      href={model.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Mở ${model.name} (thẻ mới)`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200"
                    >
                      Mở mô hình
                      <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="grid place-items-center rounded-2xl border border-dashed border-white/10 px-6 py-16 text-center">
            <Search className="h-8 w-8 text-zinc-600" aria-hidden />
            <p className="mt-3 font-medium text-zinc-300">Không tìm thấy mô hình phù hợp</p>
            <button type="button" onClick={() => { setQuery(""); setFilter("all"); }} className="mt-3 text-sm font-semibold text-violet-300 hover:text-violet-200">
              Xóa bộ lọc
            </button>
          </div>
        )}
      </div>
    </>
  );
}
