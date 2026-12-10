export type FlowtModelId = "flowt-4-5" | "flowt-5-0" | "flowt-5-1";
export type PlanTier = "free" | "premium";
import { canUsePlanFeature } from "@/domain/plan";

export interface FlowtModel {
  id: FlowtModelId;
  label: string;
  shortLabel: string;
  description: string;
  tier: PlanTier;
  geminiModelEnv: "GEMINI_MODEL_FLOWT_4_5" | "GEMINI_MODEL_FLOWT_5_0" | "GEMINI_MODEL_FLOWT_5_1";
  dailyLimit: { free: number | null; premium: number | null };
  responseStyle: "concise" | "structured" | "thorough";
}

export const flowtModels: readonly FlowtModel[] = [
  { id: "flowt-4-5", label: "Flowt 4.5", shortLabel: "4.5", description: "Cepat untuk mencatat transaksi dan tanya jawab harian.", tier: "free", geminiModelEnv: "GEMINI_MODEL_FLOWT_4_5", dailyLimit: { free: 10, premium: null }, responseStyle: "concise" },
  { id: "flowt-5-0", label: "Flowt 5.0", shortLabel: "5.0", description: "Lebih teliti untuk analisis pengeluaran dan budget.", tier: "premium", geminiModelEnv: "GEMINI_MODEL_FLOWT_5_0", dailyLimit: { free: null, premium: null }, responseStyle: "structured" },
  { id: "flowt-5-1", label: "Flowt 5.1", shortLabel: "5.1", description: "Lebih mendalam untuk simulasi dan rencana keuangan.", tier: "premium", geminiModelEnv: "GEMINI_MODEL_FLOWT_5_1", dailyLimit: { free: null, premium: null }, responseStyle: "thorough" },
];

export function resolveFlowtModel(modelId?: string): FlowtModel {
  return flowtModels.find((model) => model.id === modelId) ?? flowtModels[0]!;
}

export function canUseFlowtModel(plan: PlanTier, modelId: string): boolean {
  const model = resolveFlowtModel(modelId);
  return model.tier === "free" || canUsePlanFeature(plan, "advancedModels");
}
