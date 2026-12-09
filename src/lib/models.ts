import type { ModelOption } from "@/lib/types";

export const DEMO_MODEL_ID = "demo";

const DEFAULT_BASE_URL = "https://api.openai.com/v1";
const DEFAULT_MODEL_ID = "gpt-4o-mini";

export type LlmConfig = {
  /** true khi đã cấu hình API key: dùng mô hình thật thay vì chế độ demo */
  live: boolean;
  apiKey: string;
  baseUrl: string;
  modelIds: string[];
};

/** Đọc cấu hình nhà cung cấp AI (tương thích OpenAI) từ biến môi trường. Chỉ dùng ở server. */
export function getLlmConfig(): LlmConfig {
  const apiKey = (process.env.LLM_API_KEY || process.env.OPENAI_API_KEY || "").trim();
  const baseUrl = (process.env.LLM_BASE_URL || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
  const modelIds = (process.env.LLM_MODELS || DEFAULT_MODEL_ID)
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  return {
    live: apiKey.length > 0,
    apiKey,
    baseUrl,
    modelIds: modelIds.length > 0 ? modelIds : [DEFAULT_MODEL_ID],
  };
}

export function listModels(): ModelOption[] {
  const config = getLlmConfig();
  if (!config.live) {
    return [{ id: DEMO_MODEL_ID, label: "Demo (chưa có API key)" }];
  }
  return config.modelIds.map((id) => ({ id, label: id }));
}

/** Dùng mô hình được yêu cầu nếu nằm trong danh sách, ngược lại dùng mô hình mặc định. */
export function resolveModel(requested: string | null): string {
  const models = listModels();
  return models.find((model) => model.id === requested)?.id ?? models[0].id;
}
