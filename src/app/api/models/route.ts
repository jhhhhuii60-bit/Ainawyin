import { DEMO_MODEL_ID, getLlmConfig, listModels } from "@/lib/models";

export const dynamic = "force-dynamic";

export function GET() {
  const models = listModels();
  return Response.json({
    live: getLlmConfig().live,
    models,
    defaultModel: models[0]?.id ?? DEMO_MODEL_ID,
  });
}
