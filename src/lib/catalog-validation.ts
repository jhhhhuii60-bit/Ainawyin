import { MODEL_TYPE_IDS, TOOL_CATEGORY_IDS, TOOL_PRICING_IDS } from "@/lib/catalog";

type Payload = Record<string, unknown>;
type ParseResult<T> = { value: T; error: null } | { value: null; error: string };

export type ToolWrite = {
  name: string;
  developer: string;
  category: (typeof TOOL_CATEGORY_IDS)[number];
  url: string;
  description: string;
  freeTier: string;
  note: string;
  tags: string[];
  pros: string[];
  cons: string[];
  pricing: (typeof TOOL_PRICING_IDS)[number];
  noSignup: boolean;
  featured: boolean;
  iconDomain: string | null;
  sortOrder: number;
};

export type ModelWrite = {
  name: string;
  provider: string;
  type: (typeof MODEL_TYPE_IDS)[number];
  url: string;
  description: string;
  freeTier: string;
  note: string;
  tags: string[];
  openSource: boolean;
  featured: boolean;
  sortOrder: number;
};

export function readPayload(value: unknown): Payload | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Payload;
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function boundedString(value: unknown, label: string, max: number, required = false): ParseResult<string> {
  const text = stringValue(value);
  if (required && !text) return { value: null, error: `Vui lòng nhập ${label.toLowerCase()}.` };
  if (text.length > max) return { value: null, error: `${label} tối đa ${max} ký tự.` };
  return { value: text, error: null };
}

function parseUrl(value: unknown): ParseResult<string> {
  const raw = stringValue(value);
  if (!raw || raw.length > 500) return { value: null, error: "Liên kết cần có và không vượt quá 500 ký tự." };
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(candidate);
    if (!(["http:", "https:"].includes(url.protocol)) || !url.hostname) {
      return { value: null, error: "Liên kết chỉ được dùng http:// hoặc https://." };
    }
    if (url.username || url.password) return { value: null, error: "Không nhập tài khoản hoặc mật khẩu trong liên kết." };
    return { value: url.toString(), error: null };
  } catch {
    return { value: null, error: "Liên kết chưa hợp lệ. Ví dụ: https://example.com" };
  }
}

function parseTags(value: unknown): ParseResult<string[]> {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : [];
  const tags = [...new Set(raw.map((item) => stringValue(item)).filter(Boolean))];
  if (tags.length > 12) return { value: null, error: "Tối đa 12 thẻ tag." };
  if (tags.some((tag) => tag.length > 32)) return { value: null, error: "Mỗi tag tối đa 32 ký tự." };
  return { value: tags, error: null };
}

/** Ưu/nhược điểm: nhận mảng hoặc chuỗi nhiều dòng, mỗi ý tối đa 160 ký tự. */
export function parseLines(value: unknown, label: string): ParseResult<string[]> {
  const raw = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\r?\n/) : [];
  const items = [...new Set(raw.map((item) => stringValue(item)).filter(Boolean))];
  if (items.length > 10) return { value: null, error: `${label} tối đa 10 ý.` };
  if (items.some((item) => item.length > 160)) return { value: null, error: `Mỗi ý trong ${label.toLowerCase()} tối đa 160 ký tự.` };
  return { value: items, error: null };
}

function parseSortOrder(value: unknown): ParseResult<number> {
  const number = value === undefined || value === null || value === "" ? 0 : Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 100_000) {
    return { value: null, error: "Thứ tự hiển thị phải là số từ 0 đến 100.000." };
  }
  return { value: Math.floor(number), error: null };
}

function booleanValue(value: unknown) {
  return value === true || value === "true" || value === "on" || value === 1;
}

function parseIconDomain(value: unknown): ParseResult<string | null> {
  const raw = stringValue(value);
  if (!raw) return { value: null, error: null };
  if (raw.length > 200) return { value: null, error: "Tên miền icon tối đa 200 ký tự." };
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!url.hostname || url.username || url.password) {
      return { value: null, error: "Tên miền icon chưa hợp lệ." };
    }
    return { value: url.hostname.toLowerCase(), error: null };
  } catch {
    return { value: null, error: "Tên miền icon chưa hợp lệ." };
  }
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function parseToolWrite(payload: Payload): ParseResult<ToolWrite> {
  const name = boundedString(payload.name, "Tên công cụ", 100, true);
  const developer = boundedString(payload.developer, "Nhà phát triển", 100, true);
  const url = parseUrl(payload.url);
  const description = boundedString(payload.description, "Mô tả", 1800, true);
  const freeTier = boundedString(payload.freeTier, "Thông tin gói miễn phí", 1200, true);
  const note = boundedString(payload.note, "Ghi chú", 1000);
  const tags = parseTags(payload.tags);
  const pros = parseLines(payload.pros, "Ưu điểm");
  const cons = parseLines(payload.cons, "Nhược điểm");
  const iconDomain = parseIconDomain(payload.iconDomain);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const category = stringValue(payload.category);
  const pricing = stringValue(payload.pricing);

  for (const result of [name, developer, url, description, freeTier, note, tags, pros, cons, iconDomain, sortOrder]) {
    if (result.error) return { value: null, error: result.error };
  }
  if (!TOOL_CATEGORY_IDS.includes(category as (typeof TOOL_CATEGORY_IDS)[number])) {
    return { value: null, error: "Hãy chọn một danh mục: tạo video, tạo code, tạo hình ảnh hoặc tạo nhạc." };
  }
  if (!TOOL_PRICING_IDS.includes(pricing as (typeof TOOL_PRICING_IDS)[number])) {
    return { value: null, error: "Hình thức miễn phí chưa hợp lệ." };
  }

  return {
    value: {
      name: name.value!,
      developer: developer.value!,
      category: category as ToolWrite["category"],
      url: url.value!,
      description: description.value!,
      freeTier: freeTier.value!,
      note: note.value!,
      tags: tags.value!,
      pros: pros.value!,
      cons: cons.value!,
      pricing: pricing as ToolWrite["pricing"],
      noSignup: booleanValue(payload.noSignup),
      featured: booleanValue(payload.featured),
      iconDomain: iconDomain.value,
      sortOrder: sortOrder.value!,
    },
    error: null,
  };
}

export function parseModelWrite(payload: Payload): ParseResult<ModelWrite> {
  const name = boundedString(payload.name, "Tên mô hình", 100, true);
  const provider = boundedString(payload.provider, "Nhà phát triển", 100, true);
  const url = parseUrl(payload.url);
  const description = boundedString(payload.description, "Mô tả", 1800, true);
  const freeTier = boundedString(payload.freeTier, "Thông tin gói miễn phí", 1200, true);
  const note = boundedString(payload.note, "Ghi chú", 1000);
  const tags = parseTags(payload.tags);
  const sortOrder = parseSortOrder(payload.sortOrder);
  const type = stringValue(payload.type);

  for (const result of [name, provider, url, description, freeTier, note, tags, sortOrder]) {
    if (result.error) return { value: null, error: result.error };
  }
  if (!MODEL_TYPE_IDS.includes(type as (typeof MODEL_TYPE_IDS)[number])) {
    return { value: null, error: "Hãy chọn nhóm chức năng của mô hình AI." };
  }

  return {
    value: {
      name: name.value!,
      provider: provider.value!,
      type: type as ModelWrite["type"],
      url: url.value!,
      description: description.value!,
      freeTier: freeTier.value!,
      note: note.value!,
      tags: tags.value!,
      openSource: booleanValue(payload.openSource),
      featured: booleanValue(payload.featured),
      sortOrder: sortOrder.value!,
    },
    error: null,
  };
}
