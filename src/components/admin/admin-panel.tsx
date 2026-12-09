"use client";

import { useMemo, useState, type Dispatch, type SetStateAction } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  CodeXml,
  ExternalLink,
  Eye,
  ImageIcon,
  LoaderCircle,
  LogOut,
  Pencil,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  Video,
  X,
} from "lucide-react";
import type { AiModelType } from "@/data/ai-models";
import { MODEL_TYPE_LABELS } from "@/data/ai-models";
import type { CategoryId, Pricing } from "@/data/ai-tools";
import { CATEGORIES, PRICING_LABELS } from "@/data/ai-tools";
import type { CatalogModel, CatalogTool } from "@/lib/catalog";
import { OwnerAvatar } from "@/components/directory/owner-avatar";
import { SITE } from "@/lib/site";
import type { SiteContent } from "@/lib/site-settings";
import { SiteContentEditor } from "./site-content-editor";

type ToolDraft = Omit<CatalogTool, "tags" | "note" | "iconDomain" | "pros" | "cons"> & {
  tags: string;
  note: string;
  iconDomain: string;
  pros: string;
  cons: string;
};
type ModelDraft = Omit<CatalogModel, "tags" | "note"> & { tags: string; note: string };
type ActiveEditor = { type: "tool" | "model"; slug?: string } | null;

type Props = { initialTools: CatalogTool[]; initialModels: CatalogModel[]; initialContent: SiteContent };

const FIELD =
  "mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/10";
const TEXTAREA =
  "mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm leading-relaxed text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/60 focus:ring-4 focus:ring-violet-500/10";

function newTool(order = 0): ToolDraft {
  return {
    slug: "",
    name: "",
    developer: "",
    category: "video",
    url: "",
    description: "",
    freeTier: "",
    note: "",
    tags: "",
    pros: "",
    cons: "",
    pricing: "freemium",
    noSignup: false,
    featured: false,
    iconDomain: "",
    sortOrder: order,
  };
}

function editTool(tool: CatalogTool): ToolDraft {
  return {
    ...tool,
    note: tool.note ?? "",
    iconDomain: tool.iconDomain ?? "",
    tags: tool.tags.join(", "),
    pros: (tool.pros ?? []).join("\n"),
    cons: (tool.cons ?? []).join("\n"),
  };
}

function newModel(order = 0): ModelDraft {
  return {
    slug: "",
    name: "",
    provider: "",
    type: "text",
    url: "",
    description: "",
    freeTier: "",
    note: "",
    tags: "",
    openSource: false,
    featured: false,
    sortOrder: order,
  };
}

function editModel(model: CatalogModel): ModelDraft {
  return { ...model, note: model.note ?? "", tags: model.tags.join(", ") };
}

function sortTools(items: CatalogTool[]) {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "vi"));
}

function sortModels(items: CatalogModel[]) {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "vi"));
}

function slugText(slug: string) {
  return slug || "slug tự tạo từ tên";
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
  disabled = false,
  maxLength,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-zinc-200">
      {label}{required && <span className="ml-1 text-rose-400">*</span>}
      <input
        className={`${FIELD} ${disabled ? "cursor-not-allowed text-zinc-500" : ""}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        required={required}
        disabled={disabled}
        maxLength={maxLength}
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
  required = false,
  rows = 3,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-zinc-200">
      {label}{required && <span className="ml-1 text-rose-400">*</span>}
      <textarea
        className={TEXTAREA}
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="block text-sm font-medium text-zinc-200">
      {label}
      <span className="relative block">
        <select className={`${FIELD} appearance-none pr-9`} value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => (
            <option key={option.value} value={option.value} className="bg-zinc-900">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-400" aria-hidden />
      </span>
    </label>
  );
}

function CheckField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-white/[0.05]">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-violet-400"
      />
      {label}
    </label>
  );
}

function ToolEditor({
  draft,
  setDraft,
  editing,
  saving,
  onSubmit,
  onCancel,
}: {
  draft: ToolDraft;
  setDraft: Dispatch<SetStateAction<ToolDraft>>;
  editing: boolean;
  saving: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  const update = <K extends keyof ToolDraft>(key: K, value: ToolDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tên công cụ" value={draft.name} onChange={(value) => update("name", value)} placeholder="Ví dụ: Google Flow" required maxLength={100} />
        <Field label="Nhà phát triển" value={draft.developer} onChange={(value) => update("developer", value)} placeholder="Ví dụ: Google" required maxLength={100} />
        <SelectField
          label="Danh mục"
          value={draft.category}
          onChange={(value) => update("category", value as CategoryId)}
          options={CATEGORIES.map((category) => ({ value: category.id, label: category.title }))}
        />
        <SelectField
          label="Loại gói miễn phí"
          value={draft.pricing}
          onChange={(value) => update("pricing", value as Pricing)}
          options={Object.entries(PRICING_LABELS).map(([value, label]) => ({ value, label }))}
        />
        <Field label="Liên kết trang" value={draft.url} onChange={(value) => update("url", value)} placeholder="https://example.com" required maxLength={500} />
        <Field label="Slug (đường dẫn ngắn)" value={draft.slug} onChange={(value) => update("slug", value)} placeholder="để trống sẽ tự tạo từ tên" disabled={editing} maxLength={80} />
      </div>
      <TextField label="Mô tả" value={draft.description} onChange={(value) => update("description", value)} placeholder="Công cụ này làm được gì?" required rows={3} maxLength={1800} />
      <TextField label="Gói miễn phí" value={draft.freeTier} onChange={(value) => update("freeTier", value)} placeholder="Hạn mức hoặc quyền lợi miễn phí" required rows={2} maxLength={1200} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Lưu ý" value={draft.note} onChange={(value) => update("note", value)} placeholder="Hình mờ, giới hạn, quyền riêng tư…" rows={3} maxLength={1000} />
        <TextField label="Tags, phân cách bằng dấu phẩy" value={draft.tags} onChange={(value) => update("tags", value)} placeholder="Tạo video, Miễn phí, Không cần đăng ký" rows={3} maxLength={400} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Ưu điểm (mỗi dòng một ý)" value={draft.pros} onChange={(value) => update("pros", value)} placeholder={"Miễn phí mỗi ngày\nTạo nhanh, dễ dùng"} rows={4} maxLength={1200} />
        <TextField label="Nhược điểm (mỗi dòng một ý)" value={draft.cons} onChange={(value) => update("cons", value)} placeholder={"Có hình mờ\nGiới hạn thời lượng"} rows={4} maxLength={1200} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tên miền lấy biểu tượng (không bắt buộc)" value={draft.iconDomain ?? ""} onChange={(value) => update("iconDomain", value)} placeholder="để trống dùng theo liên kết" maxLength={200} />
        <Field label="Thứ tự hiển thị" type="number" value={draft.sortOrder} onChange={(value) => update("sortOrder", Number(value))} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <CheckField label="Không cần đăng ký" checked={draft.noSignup ?? false} onChange={(value) => update("noSignup", value)} />
        <CheckField label="Đánh dấu nổi bật" checked={draft.featured ?? false} onChange={(value) => update("featured", value)} />
      </div>
      <EditorActions editing={editing} saving={saving} onCancel={onCancel} />
    </form>
  );
}

function ModelEditor({
  draft,
  setDraft,
  editing,
  saving,
  onSubmit,
  onCancel,
}: {
  draft: ModelDraft;
  setDraft: Dispatch<SetStateAction<ModelDraft>>;
  editing: boolean;
  saving: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}) {
  const update = <K extends keyof ModelDraft>(key: K, value: ModelDraft[K]) => setDraft((current) => ({ ...current, [key]: value }));
  const types = [
    { value: "text", label: "Ngôn ngữ & trò chuyện" },
    { value: "code", label: "Lập trình" },
    { value: "image", label: "Tạo hình ảnh" },
    { value: "video", label: "Tạo video" },
    { value: "multimodal", label: "Đa phương thức" },
  ];
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tên mô hình" value={draft.name} onChange={(value) => update("name", value)} placeholder="Ví dụ: Gemini Flash" required maxLength={100} />
        <Field label="Nhà phát triển" value={draft.provider} onChange={(value) => update("provider", value)} placeholder="Ví dụ: Google" required maxLength={100} />
        <SelectField label="Nhóm chức năng" value={draft.type} onChange={(value) => update("type", value as AiModelType)} options={types} />
        <Field label="Liên kết sử dụng" value={draft.url} onChange={(value) => update("url", value)} placeholder="https://example.com" required maxLength={500} />
        <Field label="Slug (đường dẫn ngắn)" value={draft.slug} onChange={(value) => update("slug", value)} placeholder="để trống sẽ tự tạo từ tên" disabled={editing} maxLength={80} />
        <Field label="Thứ tự hiển thị" type="number" value={draft.sortOrder} onChange={(value) => update("sortOrder", Number(value))} />
      </div>
      <TextField label="Mô tả mô hình" value={draft.description} onChange={(value) => update("description", value)} placeholder="Mô hình này phù hợp cho việc gì?" required rows={3} maxLength={1800} />
      <TextField label="Gói miễn phí" value={draft.freeTier} onChange={(value) => update("freeTier", value)} placeholder="Nền tảng nào cung cấp và có giới hạn gì?" required rows={2} maxLength={1200} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Lưu ý" value={draft.note} onChange={(value) => update("note", value)} placeholder="Giấy phép, quyền riêng tư…" rows={3} maxLength={1000} />
        <TextField label="Tags, phân cách bằng dấu phẩy" value={draft.tags} onChange={(value) => update("tags", value)} placeholder="Lập luận, Miễn phí, Mã nguồn mở" rows={3} maxLength={400} />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <CheckField label="Mô hình mã nguồn mở" checked={draft.openSource} onChange={(value) => update("openSource", value)} />
        <CheckField label="Đánh dấu nổi bật" checked={draft.featured ?? false} onChange={(value) => update("featured", value)} />
      </div>
      <EditorActions editing={editing} saving={saving} onCancel={onCancel} />
    </form>
  );
}

function EditorActions({ editing, saving, onCancel }: { editing: boolean; saving: boolean; onCancel: () => void }) {
  return (
    <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
      <button type="button" onClick={onCancel} disabled={saving} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-50">
        Hủy
      </button>
      <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60">
        {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
        {saving ? "Đang lưu…" : editing ? "Lưu thay đổi" : "Thêm vào danh sách"}
      </button>
    </div>
  );
}

export function AdminPanel({ initialTools, initialModels, initialContent }: Props) {
  const [tools, setTools] = useState(initialTools);
  const [models, setModels] = useState(initialModels);
  const [tab, setTab] = useState<"tools" | "models" | "content">("tools");
  const [search, setSearch] = useState("");
  const [editor, setEditor] = useState<ActiveEditor>(null);
  const [toolDraft, setToolDraft] = useState<ToolDraft>(() => newTool());
  const [modelDraft, setModelDraft] = useState<ModelDraft>(() => newModel());
  const [saving, setSaving] = useState(false);
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; tone: "ok" | "error" } | null>(null);

  const visibleTools = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("vi");
    return sortTools(tools).filter((tool) => !q || `${tool.name} ${tool.developer} ${tool.category} ${tool.slug}`.toLocaleLowerCase("vi").includes(q));
  }, [search, tools]);
  const visibleModels = useMemo(() => {
    const q = search.trim().toLocaleLowerCase("vi");
    return sortModels(models).filter((model) => !q || `${model.name} ${model.provider} ${model.type} ${model.slug}`.toLocaleLowerCase("vi").includes(q));
  }, [models, search]);

  function openNewTool() {
    setMessage(null);
    setToolDraft(newTool((tools.length + 1) * 1000));
    setEditor({ type: "tool" });
  }

  function openToolEditor(tool?: CatalogTool) {
    setMessage(null);
    setToolDraft(tool ? editTool(tool) : newTool((tools.length + 1) * 1000));
    setEditor(tool ? { type: "tool", slug: tool.slug } : { type: "tool" });
  }

  function openModelEditor(model?: CatalogModel) {
    setMessage(null);
    setModelDraft(model ? editModel(model) : newModel((models.length + 1) * 1000));
    setEditor(model ? { type: "model", slug: model.slug } : { type: "model" });
  }

  async function saveTool() {
    setSaving(true);
    setMessage(null);
    const isEditing = Boolean(editor?.slug);
    const url = isEditing ? `/api/admin/tools/${encodeURIComponent(editor!.slug!)}` : "/api/admin/tools";
    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...toolDraft,
          tags: toolDraft.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
          pros: toolDraft.pros.split("\n").map((line) => line.trim()).filter(Boolean),
          cons: toolDraft.cons.split("\n").map((line) => line.trim()).filter(Boolean),
        }),
      });
      const body = (await response.json().catch(() => null)) as { tool?: CatalogTool; error?: string } | null;
      if (!response.ok || !body?.tool) throw new Error(body?.error ?? "Không lưu được công cụ AI.");
      setTools((current) => sortTools(isEditing ? current.map((item) => (item.slug === body.tool!.slug ? body.tool! : item)) : [...current, body.tool!]));
      setEditor(null);
      setMessage({ text: isEditing ? `Đã cập nhật ${body.tool.name}.` : `Đã thêm ${body.tool.name} vào danh sách.`, tone: "ok" });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Không lưu được công cụ AI.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function saveModel() {
    setSaving(true);
    setMessage(null);
    const isEditing = Boolean(editor?.slug);
    const url = isEditing ? `/api/admin/models/${encodeURIComponent(editor!.slug!)}` : "/api/admin/models";
    try {
      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...modelDraft, tags: modelDraft.tags.split(",").map((tag) => tag.trim()).filter(Boolean) }),
      });
      const body = (await response.json().catch(() => null)) as { model?: CatalogModel; error?: string } | null;
      if (!response.ok || !body?.model) throw new Error(body?.error ?? "Không lưu được mô hình AI.");
      setModels((current) => sortModels(isEditing ? current.map((item) => (item.slug === body.model!.slug ? body.model! : item)) : [...current, body.model!]));
      setEditor(null);
      setMessage({ text: isEditing ? `Đã cập nhật ${body.model.name}.` : `Đã thêm mô hình ${body.model.name}.`, tone: "ok" });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Không lưu được mô hình AI.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function removeItem(kind: "tool" | "model", slug: string, name: string) {
    if (!window.confirm(`Xóa “${name}” khỏi danh mục? Thao tác này không thể hoàn tác.`)) return;
    setBusySlug(`${kind}:${slug}`);
    setMessage(null);
    try {
      const response = await fetch(`/api/admin/${kind === "tool" ? "tools" : "models"}/${encodeURIComponent(slug)}`, { method: "DELETE" });
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(body?.error ?? "Không xóa được mục này.");
      if (kind === "tool") setTools((current) => current.filter((item) => item.slug !== slug));
      else setModels((current) => current.filter((item) => item.slug !== slug));
      setMessage({ text: `Đã xóa ${name}.`, tone: "ok" });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Không xóa được mục này.", tone: "error" });
    } finally {
      setBusySlug(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => undefined);
    window.location.assign("/admin");
  }

  return (
    <main data-site-theme="dark" className="min-h-dvh bg-[#07070c] text-zinc-100 antialiased">
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#07070c]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-zinc-300 transition hover:bg-white/10" aria-label="Về AiNawyin">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-linear-to-br from-violet-500 to-fuchsia-500 text-white"><Settings2 className="h-4 w-4" /></span>
            <div><p className="text-sm font-bold text-white">Quản lý {SITE.name}</p><p className="text-[11px] text-zinc-500">Chủ sở hữu: {SITE.owner.name}</p></div>
          </div>
          <Link href="/" target="_blank" className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white">
            Mở trang <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button type="button" onClick={() => void logout()} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-200">
            <LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">Thoát</span>
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-violet-300">Bảng điều khiển riêng tư</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">Quản lý danh mục</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">Thêm, chỉnh sửa hoặc gỡ nội dung. Mọi thay đổi được lưu ngay và hiển thị trên trang công khai.</p>
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-3.5 py-2.5 text-xs text-emerald-200">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Phiên quản trị an toàn · hết hạn sau 12 giờ
          </div>
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-3">
          <Stat label="Trang AI" value={tools.length} detail="Video · code · hình ảnh" />
          <Stat label="Mô hình AI" value={models.length} detail="Ngôn ngữ · code · ảnh · video" />
          <Stat label="Danh mục công cụ" value={CATEGORIES.length} detail="Video · code · ảnh · nhạc" />
        </div>

        <div className="mt-7 flex flex-col gap-3 border-b border-white/[0.08] sm:flex-row sm:items-center">
          <div className="flex gap-1">
            <button type="button" onClick={() => { setTab("tools"); setSearch(""); setEditor(null); }} aria-pressed={tab === "tools"} className={`rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === "tools" ? "border-violet-400 text-white" : "border-transparent text-zinc-500 hover:text-zinc-200"}`}>
              Công cụ AI <span className="ml-1.5 rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums">{tools.length}</span>
            </button>
            <button type="button" onClick={() => { setTab("models"); setSearch(""); setEditor(null); }} aria-pressed={tab === "models"} className={`rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === "models" ? "border-fuchsia-400 text-white" : "border-transparent text-zinc-500 hover:text-zinc-200"}`}>
              Mô hình AI <span className="ml-1.5 rounded-full bg-white/10 px-2 py-0.5 text-xs tabular-nums">{models.length}</span>
            </button>
            <button type="button" onClick={() => { setTab("content"); setSearch(""); setEditor(null); }} aria-pressed={tab === "content"} className={`rounded-t-xl border-b-2 px-4 py-3 text-sm font-semibold transition ${tab === "content" ? "border-emerald-400 text-white" : "border-transparent text-zinc-500 hover:text-zinc-200"}`}>
              Nội dung trang
            </button>
          </div>
          {tab !== "content" && (
          <div className="flex w-full items-center gap-2 pb-3 sm:ml-auto sm:max-w-sm sm:pb-2">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Tìm kiếm danh mục</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" aria-hidden />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Tìm theo tên, nhà phát triển…" className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-9 pr-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400/50" />
            </label>
            <button type="button" onClick={tab === "tools" ? openNewTool : () => openModelEditor()} className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 text-sm font-semibold text-zinc-900 transition hover:bg-zinc-200">
              <Plus className="h-4 w-4" /> <span>Thêm {tab === "tools" ? "AI" : "mô hình"}</span>
            </button>
          </div>
        )}
        </div>

        {message && (
          <div role={message.tone === "error" ? "alert" : "status"} className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${message.tone === "ok" ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-200" : "border-rose-400/20 bg-rose-500/[0.08] text-rose-200"}`}>
            <span>{message.text}</span><button type="button" aria-label="Đóng thông báo" onClick={() => setMessage(null)}><X className="h-4 w-4" /></button>
          </div>
        )}

        {editor && tab !== "content" && (
          <section className="mt-5 rounded-2xl border border-violet-400/20 bg-[#101015] p-4 sm:p-6" aria-labelledby="editor-title">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-violet-300">{editor.slug ? "Chỉnh sửa" : "Mục mới"}</p>
                <h2 id="editor-title" className="mt-1 text-xl font-bold text-white">{editor.type === "tool" ? editor.slug ? toolDraft.name : "Thêm trang AI" : editor.slug ? modelDraft.name : "Thêm mô hình AI"}</h2>
                <p className="mt-1 text-xs text-zinc-500">Slug: {slugText(editor.slug ?? (editor.type === "tool" ? toolDraft.slug : modelDraft.slug))}</p>
              </div>
              <button type="button" onClick={() => setEditor(null)} disabled={saving} aria-label="Đóng biểu mẫu" className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-zinc-400 hover:bg-white/10 hover:text-white"><X className="h-4 w-4" /></button>
            </div>
            {editor.type === "tool" ? (
              <ToolEditor draft={toolDraft} setDraft={setToolDraft} editing={Boolean(editor.slug)} saving={saving} onSubmit={() => void saveTool()} onCancel={() => setEditor(null)} />
            ) : (
              <ModelEditor draft={modelDraft} setDraft={setModelDraft} editing={Boolean(editor.slug)} saving={saving} onSubmit={() => void saveModel()} onCancel={() => setEditor(null)} />
            )}
          </section>
        )}

        {tab === "content" ? (
          <SiteContentEditor initialContent={initialContent} />
        ) : tab === "tools" ? (
          <div className="mt-5 space-y-8">
            {CATEGORIES.map((category) => {
              const items = visibleTools.filter((tool) => tool.category === category.id);
              return (
                <section key={category.id} aria-labelledby={`admin-${category.id}`}>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 id={`admin-${category.id}`} className="text-base font-bold text-white">{category.title}</h2>
                    <span className="text-xs text-zinc-500">{items.length} mục</span>
                  </div>
                  {items.length ? (
                    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
                      <ul className="divide-y divide-white/[0.06]">
                        {items.map((tool) => (
                          <li key={tool.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white text-xs font-bold text-zinc-900">{tool.name.replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase()}</div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-semibold text-white">{tool.name}</h3>
                                {tool.featured && <span className="rounded-full bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">Nổi bật</span>}
                                <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-zinc-400">{PRICING_LABELS[tool.pricing]}</span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-zinc-500">{tool.developer} · /{tool.slug}</p>
                              <p className="mt-1 line-clamp-1 text-xs text-zinc-400">{tool.freeTier}</p>
                            </div>
                            <a href={tool.url} target="_blank" rel="noopener noreferrer" title="Mở liên kết" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white">
                              Mở link <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                            <div className="flex shrink-0 gap-2">
                              <button type="button" onClick={() => openToolEditor(tool)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.07] hover:text-white"><Pencil className="h-3.5 w-3.5" /> Sửa</button>
                              <button type="button" disabled={busySlug === `tool:${tool.slug}`} onClick={() => void removeItem("tool", tool.slug, tool.name)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/15 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50">
                                {busySlug === `tool:${tool.slug}` ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Xóa
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : <EmptyList text={search ? "Không tìm thấy công cụ phù hợp." : "Chưa có công cụ nào trong danh mục này."} />}
                </section>
              );
            })}
          </div>
        ) : (
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025]">
            {visibleModels.length ? (
              <ul className="divide-y divide-white/[0.06]">
                {visibleModels.map((model) => (
                  <li key={model.slug} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-fuchsia-400/15 bg-fuchsia-400/10 text-fuchsia-200">
                      {model.type === "video" ? <Video className="h-5 w-5" /> : model.type === "image" ? <ImageIcon className="h-5 w-5" /> : model.type === "code" ? <CodeXml className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-white">{model.name}</h3>
                        {model.featured && <span className="rounded-full bg-amber-300/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">Nổi bật</span>}
                        {model.openSource && <span className="rounded-full bg-sky-400/10 px-2 py-0.5 text-[10px] font-semibold text-sky-200">Mã nguồn mở</span>}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">{model.provider} · {MODEL_TYPE_LABELS[model.type]} · /{model.slug}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-zinc-400">{model.freeTier}</p>
                    </div>
                    <a href={model.url} target="_blank" rel="noopener noreferrer" title="Mở liên kết" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 transition hover:text-white">Mở link <ArrowUpRight className="h-3.5 w-3.5" /></a>
                    <div className="flex shrink-0 gap-2">
                      <button type="button" onClick={() => openModelEditor(model)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-zinc-300 transition hover:bg-white/[0.07] hover:text-white"><Pencil className="h-3.5 w-3.5" /> Sửa</button>
                      <button type="button" disabled={busySlug === `model:${model.slug}`} onClick={() => void removeItem("model", model.slug, model.name)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/15 px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/10 disabled:opacity-50">
                        {busySlug === `model:${model.slug}` ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />} Xóa
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <EmptyList text={search ? "Không tìm thấy mô hình phù hợp." : "Chưa có mô hình AI. Hãy thêm mô hình đầu tiên."} />}
          </div>
        )}

        <p className="mt-6 text-center text-xs leading-relaxed text-zinc-600">
          Mục đã thêm sẽ hiện trên trang chủ hoặc <Link href="/models" className="text-zinc-400 underline underline-offset-2 hover:text-white">trang mô hình AI</Link>. Đường dẫn mở ở thẻ mới, dữ liệu cập nhật trực tiếp từ PostgreSQL.
        </p>
      </div>
    </main>
  );
}

function Stat({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-3.5">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">{value}</p>
      <p className="text-xs text-zinc-500">{detail}</p>
    </div>
  );
}

function EmptyList({ text }: { text: string }) {
  return <p className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-zinc-500">{text}</p>;
}
