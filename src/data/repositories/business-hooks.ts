"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LocalBusinessRepository } from "./business";
import type { BusinessProfile, BusinessDataset } from "@/domain/business/types";
import { lockedPeriodGuard, ownerFlow, postMovedTransaction } from "@/domain/business/accounting";
import { useRepository } from "./provider";
import { queryKeys } from "./query-keys";

const repository = new LocalBusinessRepository();
export const businessQueryKeys = {
  all: ["business"] as const,
  dataset: ["business", "dataset"] as const,
  workspace: (workspaceId: string) => ["business", "workspace", workspaceId] as const,
};

export function useBusinessDataset() {
  return useQuery({ queryKey: businessQueryKeys.dataset, queryFn: () => repository.getSnapshot() });
}

export function useBusinessWorkspace(workspaceId: string) {
  return useQuery({
    queryKey: businessQueryKeys.workspace(workspaceId),
    queryFn: async () => {
      const dataset = await repository.getSnapshot();
      const workspace = dataset.workspaces.find((item) => item.id === workspaceId);
      return workspace ? { workspace, dataset } : null;
    },
    enabled: Boolean(workspaceId),
  });
}

export function useCreateBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ profile, openingBalanceMinor, template }: { profile: BusinessProfile; openingBalanceMinor: number; template?: "industry" | "standard" }) => repository.createWorkspace(profile, undefined, openingBalanceMinor, template),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}

export function useSetActiveBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workspaceId: string | null) => repository.setActiveWorkspace(workspaceId),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}

export function useSaveBusinessDataset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (snapshot: BusinessDataset) => repository.saveSnapshot(snapshot),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}

export function useLoadBusinessDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repository.loadDemo(),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}

export function useClearBusinessData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repository.clear(),
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}

export function useRecordOwnerFlow() {
  const personalRepository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { workspaceId: string; personalAccountId: string; direction: "contribution" | "withdrawal"; amountMinor: number; date: string; eventId: string }) => {
      const [personalBefore, businessBefore] = await Promise.all([personalRepository.getData(), repository.getSnapshot()]);
      const workspace = businessBefore.workspaces.find((item) => item.id === input.workspaceId);
      const personalAccount = personalBefore.accounts.find((item) => item.id === input.personalAccountId);
      if (!workspace || !personalAccount || personalAccount.currency !== "IDR") throw new Error("Pilih workspace dan akun pribadi IDR yang tersedia.");
      if (!lockedPeriodGuard(input.date, workspace.profile.lockedThrough ?? null).allowed) throw new Error("Periode bisnis terkunci.");
      const personalId = `${input.eventId}:personal`;
      const businessId = `${input.eventId}:business`;
      if (personalBefore.transactions.some((item) => item.ownerFlowId === input.eventId) && (businessBefore.journalsByWorkspace[input.workspaceId] ?? []).some((item) => item.id === businessId)) return { personal: personalBefore, business: businessBefore };
      const event = ownerFlow(input.amountMinor, input.direction, input.date, input.eventId);
      const personalNext = structuredClone(personalBefore);
      personalNext.transactions.push({
        id: personalId, accountId: personalAccount.id, type: input.direction === "contribution" ? "expense" : "income",
        amountMinor: input.amountMinor, currency: "IDR", date: input.date, createdAt: new Date().toISOString(),
        merchant: input.direction === "contribution" ? "Setoran modal ke bisnis" : "Prive dari bisnis", categoryId: null,
        note: `${workspace.name} · ${input.eventId}`, ownerFlow: input.direction, ownerFlowId: input.eventId, source: "manual",
      });
      const businessNext = structuredClone(businessBefore);
      businessNext.journalsByWorkspace[input.workspaceId] = [...(businessNext.journalsByWorkspace[input.workspaceId] ?? []), { ...event.business, id: businessId }];
      await repository.saveSnapshot(businessNext);
      try {
        await personalRepository.saveData(personalNext);
      } catch (error) {
        await repository.saveSnapshot(businessBefore);
        throw error;
      }
      return { personal: personalNext, business: businessNext };
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.all }),
        queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
      ]);
    },
  });
}

export function useCreateBusinessMoveDraft() {
  const personalRepository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { workspaceId: string; transactionId: string }) => {
      const [personalBefore, businessBefore] = await Promise.all([personalRepository.getData(), repository.getSnapshot()]);
      const transaction = personalBefore.transactions.find((item) => item.id === input.transactionId);
      const workspace = businessBefore.workspaces.find((item) => item.id === input.workspaceId);
      if (!transaction || !workspace || transaction.type === "transfer" || transaction.ownerFlow || transaction.movedToWorkspaceId) throw new Error("Transaksi ini tidak dapat dipindahkan.");
      if (transaction.currency !== "IDR") throw new Error("Pindah transaksi lintas mata uang belum didukung.");
      const moveId = crypto.randomUUID();
      const accountName = personalBefore.accounts.find((account) => account.id === transaction.accountId)?.name ?? "Akun Pribadi";
      const personalNext = structuredClone(personalBefore);
      const source = personalNext.transactions.find((item) => item.id === transaction.id);
      if (!source) throw new Error("Transaksi Pribadi tidak ditemukan.");
      source.movedToWorkspaceId = input.workspaceId;
      const businessNext = structuredClone(businessBefore);
      businessNext.movedDraftsByWorkspace ??= {};
      businessNext.movedDraftsByWorkspace[input.workspaceId] ??= [];
      businessNext.movedDraftsByWorkspace[input.workspaceId]!.push({ id: moveId, sourceTransactionId: transaction.id, sourceAccountName: accountName, date: transaction.date, type: transaction.type, amountMinor: transaction.amountMinor, merchant: transaction.merchant, note: transaction.note, status: "draft" });
      await repository.saveSnapshot(businessNext);
      try {
        await personalRepository.saveData(personalNext);
      } catch (error) {
        await repository.saveSnapshot(businessBefore);
        throw error;
      }
      return moveId;
    },
    onSuccess: async () => Promise.all([queryClient.invalidateQueries({ queryKey: queryKeys.all }), queryClient.invalidateQueries({ queryKey: businessQueryKeys.all })]),
  });
}

export function useConfirmBusinessMoveDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { workspaceId: string; draftId: string }) => {
      const before = await repository.getSnapshot();
      const drafts = before.movedDraftsByWorkspace?.[input.workspaceId] ?? [];
      const draft = drafts.find((item) => item.id === input.draftId);
      if (!draft || draft.status !== "draft") throw new Error("Draf pindahan sudah diproses atau tidak tersedia.");
      const workspace = before.workspaces.find((item) => item.id === input.workspaceId);
      if (!workspace || !lockedPeriodGuard(draft.date, workspace.profile.lockedThrough ?? null).allowed) throw new Error("Tanggal transaksi berada dalam periode terkunci.");
      const after = structuredClone(before);
      after.journalsByWorkspace[input.workspaceId] = [...(after.journalsByWorkspace[input.workspaceId] ?? []), postMovedTransaction({ id: `${draft.id}:posted`, date: draft.date, type: draft.type, amountMinor: draft.amountMinor, merchant: draft.merchant })];
      after.movedDraftsByWorkspace![input.workspaceId] = drafts.map((item) => item.id === draft.id ? { ...item, status: "confirmed" } : item);
      await repository.saveSnapshot(after);
      return after;
    },
    onSuccess: async () => queryClient.invalidateQueries({ queryKey: businessQueryKeys.all }),
  });
}
