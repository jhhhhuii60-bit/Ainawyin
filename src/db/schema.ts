import { bigint, boolean, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";

// ── AiNawyin: lượt tương tác và đề xuất ────────────────────────────

/** Lượt thích và lượt truy cập của từng công cụ (khóa là slug). */
export const toolStats = pgTable("tool_stats", {
  slug: text("slug").primaryKey(),
  likes: integer("likes").notNull().default(0),
  visits: integer("visits").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Đề xuất công cụ AI mới do người xem gửi cho chủ sở hữu. */
export const toolSuggestions = pgTable(
  "tool_suggestions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    url: text("url").notNull(),
    category: text("category").notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("tool_suggestions_created_idx").on(table.createdAt)],
);

// ── Danh mục công cụ AI: quản lý tại /admin ─────────────────────────

/** Công cụ AI công khai trên trang chủ — được quản lý tại /admin. */
export const aiTools = pgTable(
  "ai_tools",
  {
    slug: text("slug").primaryKey(),
    name: text("name").notNull(),
    developer: text("developer").notNull(),
    category: text("category").notNull(),
    url: text("url").notNull(),
    description: text("description").notNull(),
    freeTier: text("free_tier").notNull(),
    note: text("note").notNull().default(""),
    tags: text("tags").array().notNull().default([]),
    pros: text("pros").array().notNull().default([]),
    cons: text("cons").array().notNull().default([]),
    pricing: text("pricing").notNull().default("freemium"),
    noSignup: boolean("no_signup").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    iconDomain: text("icon_domain"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("ai_tools_category_order_idx").on(table.category, table.sortOrder)],
);

/** Mô hình AI được giới thiệu riêng tại /models và quản lý cùng trong /admin. */
export const aiModels = pgTable(
  "ai_models",
  {
    slug: text("slug").primaryKey(),
    name: text("name").notNull(),
    provider: text("provider").notNull(),
    type: text("type").notNull(),
    url: text("url").notNull(),
    description: text("description").notNull(),
    freeTier: text("free_tier").notNull(),
    note: text("note").notNull().default(""),
    tags: text("tags").array().notNull().default([]),
    openSource: boolean("open_source").notNull().default(false),
    featured: boolean("featured").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("ai_models_type_order_idx").on(table.type, table.sortOrder)],
);

/** Cờ lưu trạng thái seed, không tự khôi phục khi quản trị xóa hết mục. */
export const catalogMeta = pgTable("catalog_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Nội dung trang do quản trị viên chỉnh sửa: tên trang, khẩu hiệu, ưu/nhược điểm mục tạo video… */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Người dùng đăng nhập bằng Google. */
export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    provider: text("provider").notNull().default("google"),
    providerAccountId: text("provider_account_id").notNull(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    avatarUrl: text("avatar_url"),
    /** Tên đăng nhập (chỉ có ở tài khoản đăng ký bằng mật khẩu), lưu dạng chữ thường. */
    username: text("username"),
    passwordHash: text("password_hash"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("users_email_idx").on(table.email),
    uniqueIndex("users_provider_account_idx").on(table.provider, table.providerAccountId),
    uniqueIndex("users_username_idx").on(table.username),
  ],
);

export type UserRow = typeof users.$inferSelect;

// ── Thư viện ảnh & video ───────────────────────────────────────────

/** Ảnh hoặc video trong thư viện. status = "approved" mới hiển thị công khai. */
export const mediaItems = pgTable(
  "media_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    title: text("title").notNull().default(""),
    note: text("note").notNull().default(""),
    pathname: text("pathname").notNull(),
    url: text("url").notNull(),
    contentType: text("content_type").notNull().default(""),
    size: bigint("size", { mode: "number" }).notNull().default(0),
    status: text("status").notNull().default("pending"),
    submittedBy: uuid("submitted_by").references(() => users.id, { onDelete: "set null" }),
    submitterName: text("submitter_name").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
  },
  (table) => [index("media_items_kind_status_idx").on(table.kind, table.status, table.createdAt)],
);

export type MediaItemRow = typeof mediaItems.$inferSelect;

/** Bình luận bên dưới mỗi video. */
export const mediaComments = pgTable(
  "media_comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => mediaItems.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("media_comments_media_created_idx").on(table.mediaId, table.createdAt)],
);

// ── Arena Chat (/chat) ─────────────────────────────────────────────

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Mã thiết bị ẩn danh do trình duyệt tạo, dùng để tách lịch sử giữa các thiết bị.
    ownerId: text("owner_id").notNull(),
    title: text("title").notNull().default("Cuộc trò chuyện mới"),
    model: text("model").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("conversations_owner_updated_idx").on(table.ownerId, table.updatedAt)],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(),
    content: text("content").notNull().default(""),
    model: text("model"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("messages_conversation_created_idx").on(table.conversationId, table.createdAt)],
);

export type ConversationRow = typeof conversations.$inferSelect;
export type MessageRow = typeof messages.$inferSelect;
