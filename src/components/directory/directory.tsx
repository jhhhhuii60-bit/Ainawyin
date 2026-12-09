"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BellRing, Heart, Search, SearchX, ThumbsDown, ThumbsUp, X } from "lucide-react";
import {
  PRICING_LABELS,
  getDomain,
  type AiTool,
  type ToolCategory,
  type ToolStatsMap,
} from "@/data/ai-tools";
import { CATEGORY_THEMES } from "./category-theme";
import { ToolCard } from "./tool-card";

type FilterId = "all" | "free" | "open-source" | "no-signup" | "liked";
type SortId = "recommended" | "popular" | "name";

const LIKED_STORAGE_KEY = "ainawyin:liked";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "free", label: "Miễn phí hoàn toàn" },
  { id: "open-source", label: "Mã nguồn mở" },
  { id: "no-signup", label: "Không cần đăng ký" },
  { id: "liked", label: "Đã thích" },
];

const SORTS: { id: SortId; label: string }[] = [
  { id: "recommended", label: "Đề xuất" },
  { id: "popular", label: "Phổ biến nhất" },
  { id: "name", label: "Tên A → Z" },
];

/** Bỏ dấu tiếng Việt để tìm "anh thanh video" vẫn ra "Ảnh thành video". */
function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

export function Directory({
  categories,
  initialStats,
  videoPros = [],
  videoCons = [],
}: {
  categories: ToolCategory[];
  initialStats: ToolStatsMap;
  videoPros?: string[];
  videoCons?: string[];
}) {
  const allTools = useMemo(() => categories.flatMap((category) => category.tools), [categories]);
  const searchIndex = useMemo(
    () =>
      new Map(
        allTools.map((tool) => [
          tool.slug,
          normalizeText(
            [tool.name, tool.developer, tool.description, tool.freeTier, tool.note ?? "", getDomain(tool.url), ...tool.tags].join(
              " ",
            ),
          ),
        ]),
      ),
    [allTools],
  );
  const filterOptions = useMemo(
    () =>
      FILTERS.map((option) => ({
        ...option,
        count:
          option.id === "all"
            ? allTools.length
            : option.id === "liked"
              ? undefined
              : allTools.filter((tool) =>
                  option.id === "free"
                    ? tool.pricing === "free"
                    : option.id === "open-source"
                      ? tool.pricing === "open-source"
                      : tool.noSignup,
                ).length,
      })),
    [allTools],
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [sort, setSort] = useState<SortId>("recommended");
  const [stats, setStats] = useState<ToolStatsMap>(initialStats);
  const [liked, setLiked] = useState<ReadonlySet<string>>(() => new Set());
  const [likesLoaded, setLikesLoaded] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const pendingLikesRef = useRef(new Set<string>());

  // Danh sách công cụ đã thích được lưu trên trình duyệt này.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LIKED_STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        setLiked(new Set(parsed.filter((value): value is string => typeof value === "string")));
      }
    } catch {
      // localStorage không khả dụng (ví dụ chế độ ẩn danh nghiêm ngặt)
    }
    setLikesLoaded(true);
  }, []);

  useEffect(() => {
    if (!likesLoaded) return;
    try {
      window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify([...liked]));
    } catch {
      // Bỏ qua nếu không lưu được
    }
  }, [liked, likesLoaded]);

  // Phím tắt "/" để nhảy tới ô tìm kiếm.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))) return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const applyLikeDelta = useCallback((slug: string, delta: 1 | -1) => {
    setLiked((prev) => {
      const next = new Set(prev);
      if (delta > 0) next.add(slug);
      else next.delete(slug);
      return next;
    });
    setStats((prev) => {
      const current = prev[slug] ?? { likes: 0, visits: 0 };
      return { ...prev, [slug]: { ...current, likes: Math.max(0, current.likes + delta) } };
    });
  }, []);

  const toggleLike = useCallback(
    async (slug: string) => {
      if (pendingLikesRef.current.has(slug)) return;
      pendingLikesRef.current.add(slug);
      const willLike = !liked.has(slug);
      applyLikeDelta(slug, willLike ? 1 : -1);

      try {
        const response = await fetch(`/api/tools/${encodeURIComponent(slug)}/like`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ liked: willLike }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as { likes?: unknown; visits?: unknown };
        const likes = data.likes;
        const visits = data.visits;
        if (typeof likes === "number") {
          setStats((prev) => ({
            ...prev,
            [slug]: { likes, visits: typeof visits === "number" ? visits : (prev[slug]?.visits ?? 0) },
          }));
        }
      } catch {
        applyLikeDelta(slug, willLike ? -1 : 1); // Hoàn tác nếu máy chủ lỗi
      } finally {
        pendingLikesRef.current.delete(slug);
      }
    },
    [applyLikeDelta, liked],
  );

  const recordVisit = useCallback((slug: string) => {
    const endpoint = `/api/tools/${encodeURIComponent(slug)}/visit`;
    try {
      if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon(endpoint)) return;
    } catch {
      // Dùng fetch dự phòng bên dưới
    }
    void fetch(endpoint, { method: "POST", keepalive: true }).catch(() => undefined);
  }, []);

  const terms = useMemo(() => normalizeText(query.trim()).split(/\s+/).filter(Boolean), [query]);
  const isFiltering = terms.length > 0 || filter !== "all";

  const sections = useMemo(() => {
    const popularity = (slug: string) => {
      const item = stats[slug];
      return item ? item.likes * 3 + item.visits : 0;
    };
    const matches = (tool: AiTool) => {
      if (filter === "free" && tool.pricing !== "free") return false;
      if (filter === "open-source" && tool.pricing !== "open-source") return false;
      if (filter === "no-signup" && !tool.noSignup) return false;
      if (filter === "liked" && !liked.has(tool.slug)) return false;
      if (terms.length === 0) return true;
      const haystack = searchIndex.get(tool.slug) ?? "";
      return terms.every((term) => haystack.includes(term));
    };

    return categories.map((category) => {
      const tools = category.tools.filter(matches);
      if (sort === "name") tools.sort((a, b) => a.name.localeCompare(b.name, "vi"));
      if (sort === "popular") tools.sort((a, b) => popularity(b.slug) - popularity(a.slug));
      return { category, tools };
    });
  }, [categories, filter, liked, searchIndex, sort, stats, terms]);

  const visibleCount = sections.reduce((sum, section) => sum + section.tools.length, 0);

  const resetFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <div className="relative">
      {/* Thanh công cụ: tìm kiếm, lọc, sắp xếp (dính trên đầu khi cuộn ở màn hình lớn) */}
      <div id="danh-sach" className="relative z-30 scroll-mt-16 md:sticky md:top-16">
        <div className="border-y border-white/[0.06] bg-[#07070c]/85 backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="relative flex-1">
                <span className="sr-only">Tìm công cụ AI</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
                  aria-hidden
                />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tìm theo tên hoặc tính năng (ví dụ: logo, ảnh thành video, VS Code)…"
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pr-10 pl-10 text-base text-zinc-100 outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/15 md:text-sm [&::-webkit-search-cancel-button]:appearance-none"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                    aria-label="Xóa từ khóa"
                    className="absolute top-1/2 right-2.5 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-sans text-xs text-zinc-400 md:block">
                    /
                  </kbd>
                )}
              </label>

              <div className="flex items-center gap-2">
                <label htmlFor="sap-xep" className="text-sm whitespace-nowrap text-zinc-400">
                  Sắp xếp
                </label>
                <select
                  id="sap-xep"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortId)}
                  className="h-11 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-base text-zinc-100 outline-none focus:border-violet-400/60 md:flex-none md:text-sm"
                >
                  {SORTS.map((option) => (
                    <option key={option.id} value={option.id} className="bg-zinc-900">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-0.5" role="group" aria-label="Bộ lọc">
              {filterOptions.map((option) => {
                const active = filter === option.id;
                const count = option.id === "liked" ? liked.size : option.count;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFilter(option.id)}
                    aria-pressed={active}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                      active
                        ? "border-white bg-white text-zinc-900"
                        : "border-white/10 bg-white/[0.03] text-zinc-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    {option.id === "liked" && (
                      <Heart className={`h-3.5 w-3.5 ${active ? "fill-rose-500 text-rose-500" : "text-rose-400"}`} aria-hidden />
                    )}
                    {option.label}
                    {count !== undefined && (
                      <span className={`tabular-nums ${active ? "text-zinc-500" : "text-zinc-500"}`}>{count}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {isFiltering && (
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-zinc-300">
            <p>
              Tìm thấy <b className="text-white">{visibleCount}</b>/{allTools.length} công cụ
              {query.trim() && (
                <>
                  {" "}
                  cho “<b className="text-white">{query.trim()}</b>”
                </>
              )}
              {filter === "liked" && liked.size === 0 && " — bấm ♥ trên thẻ công cụ để lưu vào mục Đã thích."}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-white/10 px-3 py-1.5 font-medium text-white transition hover:bg-white/10"
            >
              Xóa bộ lọc
            </button>
          </div>
        </div>
      )}

      {sections.map(({ category, tools }) => {
        const theme = CATEGORY_THEMES[category.id];
        const Icon = theme.icon;
        return (
          <section
            key={category.id}
            id={category.anchor}
            aria-labelledby={`${category.anchor}-tieu-de`}
            className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 md:scroll-mt-52"
          >
            <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="flex items-start gap-4">
                <span
                  className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${theme.gradient} text-white shadow-lg ${theme.glow}`}
                >
                  <Icon className="h-7 w-7" aria-hidden />
                </span>
                <div>
                  <p className={`text-xs font-bold tracking-[0.25em] uppercase ${theme.text}`}>Phần {category.order}</p>
                  <h2
                    id={`${category.anchor}-tieu-de`}
                    className="mt-1 text-3xl font-extrabold tracking-tight text-white md:text-4xl"
                  >
                    {category.title}
                  </h2>
                  <p className="mt-2 max-w-2xl leading-relaxed text-zinc-400">{category.description}</p>
                </div>
              </div>
              <span
                className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full border px-3 py-1 text-sm font-medium md:self-auto ${theme.border} ${theme.softBg} ${theme.text}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${theme.dot}`} aria-hidden />
                {isFiltering ? `${tools.length}/${category.tools.length}` : category.tools.length} công cụ
              </span>
            </header>

            {category.id === "video" && (videoPros.length > 0 || videoCons.length > 0) && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-emerald-200">
                    <ThumbsUp className="h-4 w-4" aria-hidden /> Ưu điểm của AI tạo video
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {videoPros.map((point) => (
                      <li key={point} className="flex gap-2 text-sm leading-relaxed text-emerald-50/85">
                        <span aria-hidden className="text-emerald-300">•</span>{point}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-rose-400/20 bg-rose-400/[0.06] p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-rose-200">
                    <ThumbsDown className="h-4 w-4" aria-hidden /> Nhược điểm cần lưu ý
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {videoCons.map((point) => (
                      <li key={point} className="flex gap-2 text-sm leading-relaxed text-rose-50/85">
                        <span aria-hidden className="text-rose-300">•</span>{point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/15 bg-amber-300/[0.06] px-4 py-3 text-sm leading-relaxed text-amber-50/90">
              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden />
              <p>
                <span className="font-semibold text-amber-200">Cập nhật mới: </span>
                {category.update}
              </p>
            </div>

            {tools.length > 0 ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {tools.map((tool) => (
                  <ToolCard
                    key={tool.slug}
                    tool={tool}
                    theme={theme}
                    stats={stats[tool.slug]}
                    liked={liked.has(tool.slug)}
                    onToggleLike={toggleLike}
                    onVisit={recordVisit}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-8 grid place-items-center rounded-2xl border border-dashed border-white/10 px-6 py-12 text-center">
                <SearchX className="h-8 w-8 text-zinc-600" aria-hidden />
                <p className="mt-3 font-medium text-zinc-300">Không có công cụ phù hợp trong mục này</p>
                <p className="mt-1 text-sm text-zinc-500">Hãy thử từ khóa khác hoặc xóa bộ lọc.</p>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
