import { and, asc, eq, inArray, notInArray } from "drizzle-orm";
import liveCatalog from "@/data/live-catalog.json";
import { db } from "@/db";
import { aiModels, aiTools, catalogMeta } from "@/db/schema";
import { CATEGORIES, type AiTool, type ToolCategory } from "@/data/ai-tools";
import { MODEL_SEEDS, type AiModel } from "@/data/ai-models";

export type ToolRow = typeof aiTools.$inferSelect;
export type ModelRow = typeof aiModels.$inferSelect;
export type CatalogTool = AiTool & { category: ToolCategory["id"]; sortOrder: number };
export type CatalogModel = AiModel & { sortOrder: number };

export const TOOL_CATEGORY_IDS = ["video", "code", "image", "music"] as const;
export const TOOL_PRICING_IDS = ["free", "freemium", "open-source"] as const;
export const MODEL_TYPE_IDS = ["text", "code", "image", "video", "multimodal"] as const;

const SEED_KEY = "ainawyin.catalog.seeded.v1";
// Bổ sung mục "Tạo nhạc, công cụ AI" và ưu/nhược điểm cho dữ liệu đã tạo ở phiên bản trước.
const SEED_MUSIC_KEY = "ainawyin.catalog.seeded.music-v2";
const SEED_LIVE_KEY = "ainawyin.catalog.synced-live-v3";

type LiveTool = {
  slug: string;
  name: string;
  developer: string;
  url: string;
  description: string;
  freeTier: string;
  note?: string;
  tags?: string[];
  pros?: string[];
  cons?: string[];
  pricing: string;
  noSignup?: boolean;
  featured?: boolean;
  iconDomain?: string;
};
const LIVE_CATALOG = liveCatalog as { category: string; tools: LiveTool[] }[];

let seedPromise: Promise<void> | null = null;

export function toCatalogTool(row: ToolRow): CatalogTool {
  return {
    slug: row.slug,
    name: row.name,
    developer: row.developer,
    url: row.url,
    description: row.description,
    freeTier: row.freeTier,
    note: row.note || undefined,
    tags: row.tags ?? [],
    pros: row.pros ?? [],
    cons: row.cons ?? [],
    pricing: row.pricing as AiTool["pricing"],
    noSignup: row.noSignup,
    featured: row.featured,
    iconDomain: row.iconDomain || undefined,
    category: row.category as CatalogTool["category"],
    sortOrder: row.sortOrder,
  };
}

export function toCatalogModel(row: ModelRow): CatalogModel {
  return {
    slug: row.slug,
    name: row.name,
    provider: row.provider,
    type: row.type as AiModel["type"],
    url: row.url,
    description: row.description,
    freeTier: row.freeTier,
    note: row.note || undefined,
    tags: row.tags ?? [],
    openSource: row.openSource,
    featured: row.featured,
    sortOrder: row.sortOrder,
  };
}

type ToolInsert = typeof aiTools.$inferInsert;

function buildToolValues(): ToolInsert[] {
  return CATEGORIES.flatMap((category) =>
    category.tools.map((tool, index) => ({
      slug: tool.slug,
      name: tool.name,
      developer: tool.developer,
      category: category.id,
      url: tool.url,
      description: tool.description,
      freeTier: tool.freeTier,
      note: tool.note ?? "",
      tags: tool.tags,
      pros: tool.pros ?? [],
      cons: tool.cons ?? [],
      pricing: tool.pricing,
      noSignup: tool.noSignup ?? false,
      featured: tool.featured ?? false,
      iconDomain: tool.iconDomain ?? null,
      sortOrder: category.order * 1000 + index,
    })),
  );
}

function buildModelValues() {
  return MODEL_SEEDS.map((model, index) => ({
    slug: model.slug,
    name: model.name,
    provider: model.provider,
    type: model.type,
    url: model.url,
    description: model.description,
    freeTier: model.freeTier,
    note: model.note ?? "",
    tags: model.tags,
    openSource: model.openSource,
    featured: model.featured ?? false,
    sortOrder: index,
  }));
}

/** Khởi tạo danh sách biên tập sẵn đúng một lần, kể cả khi nhiều request đến cùng lúc. */
export async function ensureCatalogSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = seedCatalog().catch((error: unknown) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

async function seedCatalog() {
  const markers = await db
    .select({ key: catalogMeta.key })
    .from(catalogMeta)
    .where(inArray(catalogMeta.key, [SEED_KEY, SEED_MUSIC_KEY]));
  const markerKeys = new Set(markers.map((row) => row.key));

  const toolValues = buildToolValues();

  if (!markerKeys.has(SEED_KEY)) {
    // Slug khóa chính + ON CONFLICT khiến nhiều server khởi động đồng thời vẫn an toàn.
    await db.insert(aiTools).values(toolValues).onConflictDoNothing();
    await db.insert(aiModels).values(buildModelValues()).onConflictDoNothing();
    await db.insert(catalogMeta).values({ key: SEED_KEY, value: new Date().toISOString() }).onConflictDoNothing();
  }

  if (!markerKeys.has(SEED_MUSIC_KEY)) {
    // Bổ sung các mục mới (Tạo nhạc) mà không ghi đè nội dung quản trị đã chỉnh.
    await db.insert(aiTools).values(toolValues).onConflictDoNothing();

    // Điền ưu/nhược điểm cho các công cụ video đã có nhưng còn trống.
    for (const tool of toolValues) {
      if (tool.category !== "video") continue;
      if (!tool.pros?.length && !tool.cons?.length) continue;
      await db
        .update(aiTools)
        .set({ pros: tool.pros ?? [], cons: tool.cons ?? [], updatedAt: new Date() })
        .where(and(eq(aiTools.slug, tool.slug), eq(aiTools.category, "video")));
    }

    await db
      .insert(catalogMeta)
      .values({ key: SEED_MUSIC_KEY, value: new Date().toISOString() })
      .onConflictDoNothing();
  }

  const [liveMarker] = await db
    .select({ key: catalogMeta.key })
    .from(catalogMeta)
    .where(eq(catalogMeta.key, SEED_LIVE_KEY));
  if (!liveMarker) await syncLiveCatalog();
}

/** Đồng bộ danh sách công cụ theo đúng bố cục và thứ tự của ainawyin.netlify.app. */
async function syncLiveCatalog() {
  const values: ToolInsert[] = LIVE_CATALOG.flatMap(({ category, tools }) => {
    const order = CATEGORIES.find((item) => item.id === category)?.order ?? 9;
    return tools.map((tool, index) => ({
      slug: tool.slug,
      name: tool.name,
      developer: tool.developer,
      category,
      url: tool.url,
      description: tool.description,
      freeTier: tool.freeTier,
      note: tool.note ?? "",
      tags: tool.tags ?? [],
      pros: tool.pros ?? [],
      cons: tool.cons ?? [],
      pricing: tool.pricing,
      noSignup: tool.noSignup ?? false,
      featured: tool.featured ?? false,
      iconDomain: tool.iconDomain ?? null,
      sortOrder: order * 1000 + index,
    }));
  });

  const liveSlugs = values.map((tool) => tool.slug);
  await db.delete(aiTools).where(notInArray(aiTools.slug, liveSlugs));
  for (const tool of values) {
    const { slug: _slug, ...fields } = tool;
    await db
      .insert(aiTools)
      .values(tool)
      .onConflictDoUpdate({ target: aiTools.slug, set: { ...fields, updatedAt: new Date() } });
  }
  await db.insert(catalogMeta).values({ key: SEED_LIVE_KEY, value: new Date().toISOString() }).onConflictDoNothing();
}

export async function getCatalogTools(): Promise<CatalogTool[]> {
  await ensureCatalogSeeded();
  const rows = await db.select().from(aiTools).orderBy(asc(aiTools.sortOrder), asc(aiTools.name));
  return rows.map(toCatalogTool);
}

export async function getCatalogModels(): Promise<CatalogModel[]> {
  await ensureCatalogSeeded();
  const rows = await db.select().from(aiModels).orderBy(asc(aiModels.sortOrder), asc(aiModels.name));
  return rows.map(toCatalogModel);
}

export async function getDirectoryCategories(): Promise<ToolCategory[]> {
  const tools = await getCatalogTools();
  return CATEGORIES.map(({ tools: _seedTools, ...category }) => ({
    ...category,
    tools: tools
      .filter((tool) => tool.category === category.id)
      .map(({ category: _id, sortOrder: _sortOrder, ...tool }) => tool),
  }));
}

export async function getAdminCatalog(): Promise<{ tools: CatalogTool[]; models: CatalogModel[] }> {
  const [tools, models] = await Promise.all([getCatalogTools(), getCatalogModels()]);
  return { tools, models };
}

export async function getToolRow(slug: string) {
  const [row] = await db.select().from(aiTools).where(eq(aiTools.slug, slug)).limit(1);
  return row ?? null;
}

export async function getModelRow(slug: string) {
  const [row] = await db.select().from(aiModels).where(eq(aiModels.slug, slug)).limit(1);
  return row ?? null;
}

export async function getAllToolSlugs() {
  const rows = await db.select({ slug: aiTools.slug }).from(aiTools);
  return new Set(rows.map((row) => row.slug));
}
