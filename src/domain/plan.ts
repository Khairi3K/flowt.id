import type { Transaction, UserProfile } from "./types";

export type PlanFeature = "assistantMessages" | "aiUploads" | "aiUploadsDaily" | "monthlyImports" | "sharedMembers" | "recapWeeks" | "dataExport" | "advancedModels" | "accounts" | "budgets" | "targets";
export type PlanTier = NonNullable<UserProfile["plan"]>;

export const PLAN_LIMITS: Record<PlanFeature, Record<PlanTier, number | null>> = {
  assistantMessages: { free: 10, premium: null },
  aiUploads: { free: 3, premium: 30 },
  aiUploadsDaily: { free: 3, premium: 10 },
  monthlyImports: { free: 3, premium: null },
  sharedMembers: { free: 1, premium: 5 },
  recapWeeks: { free: 4, premium: 52 },
  dataExport: { free: null, premium: null },
  advancedModels: { free: 0, premium: null },
  accounts: { free: 10, premium: null },
  budgets: { free: 5, premium: null },
  targets: { free: 3, premium: null },
};

export const PLAN_PRICING = {
  monthly: 0,
  yearly: 0,
  // Placeholder only: owner must decide prices and payment provider before launch.
} as const;

export function planLimit(plan: PlanTier | undefined, feature: PlanFeature): number | null {
  return PLAN_LIMITS[feature][plan ?? "free"];
}

export function canUsePlanFeature(plan: PlanTier | undefined, feature: PlanFeature, usage = 0): boolean {
  const limit = planLimit(plan, feature);
  return limit === null || usage < limit;
}

export function getImportUsage(transactions: readonly Transaction[], month: string): number {
  const batches = new Set<string>();
  for (const transaction of transactions) {
    if (transaction.importBatchId && transaction.date.startsWith(`${month}-`)) batches.add(transaction.importBatchId);
  }
  return batches.size;
}
