import { inArray } from "drizzle-orm";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";
import { SITE } from "@/lib/site";

export type SiteContent = {
  siteName: string;
  tagline: string;
  description: string;
  ownerName: string;
  avatarUrl: string;
  videoPros: string[];
  videoCons: string[];
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  siteName: SITE.name,
  tagline: SITE.tagline,
  description: SITE.description,
  ownerName: SITE.owner.name,
  avatarUrl: SITE.owner.avatar,
  videoPros: [
    "Không cần máy quay, diễn viên hay kỹ năng dựng phim",
    "Tạo biến thể nhanh: nhiều phong cách, nhiều ngôn ngữ",
    "Tiết kiệm chi phí so với quay dựng truyền thống",
    "Một số nền tảng cho dùng thử miễn phí mỗi ngày",
  ],
  videoCons: [
    "Clip miễn phí thường ngắn (4–10 giây) và có hình mờ",
    "Chuyển động phức tạp dễ lỗi, cần tạo lại vài lần",
    "Quyền sử dụng thương mại bị giới hạn ở gói miễn phí",
    "Giờ cao điểm có thể xếp hàng hoặc bị chặn tạo video",
  ],
};

const SETTING_KEYS = {
  siteName: "site.name",
  tagline: "site.tagline",
  description: "site.description",
  ownerName: "site.ownerName",
  avatarUrl: "site.avatarUrl",
  videoPros: "video.pros",
  videoCons: "video.cons",
} as const;

type SettingKey = keyof typeof SETTING_KEYS;

function parseList(raw: string | undefined, fallback: string[]): string[] {
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const items = parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
      return items.length ? items : fallback;
    }
  } catch {
    // Giá trị cũ không phải JSON: tách theo dòng
  }
  const items = raw.split("\n").map((line) => line.trim()).filter(Boolean);
  return items.length ? items : fallback;
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    const rows = await db
      .select({ key: siteSettings.key, value: siteSettings.value })
      .from(siteSettings)
      .where(inArray(siteSettings.key, Object.values(SETTING_KEYS)));
    const map = new Map(rows.map((row) => [row.key, row.value]));
    const text = (key: SettingKey) => map.get(SETTING_KEYS[key])?.trim() || DEFAULT_SITE_CONTENT[key];

    return {
      siteName: text("siteName") as string,
      tagline: text("tagline") as string,
      description: text("description") as string,
      ownerName: text("ownerName") as string,
      avatarUrl: text("avatarUrl") as string,
      videoPros: parseList(map.get(SETTING_KEYS.videoPros), DEFAULT_SITE_CONTENT.videoPros),
      videoCons: parseList(map.get(SETTING_KEYS.videoCons), DEFAULT_SITE_CONTENT.videoCons),
    };
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteContent(input: Partial<SiteContent>): Promise<SiteContent> {
  const entries: { key: string; value: string }[] = [];
  for (const [field, dbKey] of Object.entries(SETTING_KEYS) as [SettingKey, string][]) {
    const value = input[field];
    if (value === undefined) continue;
    entries.push({ key: dbKey, value: Array.isArray(value) ? JSON.stringify(value) : value });
  }

  for (const entry of entries) {
    await db
      .insert(siteSettings)
      .values({ key: entry.key, value: entry.value, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: entry.value, updatedAt: new Date() },
      });
  }

  return getSiteContent();
}
