"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { appendManualTransactions, createManualTransactions } from "@/domain/manual-transactions";
import { deleteAccountData, saveAccountData } from "@/domain/account-activity";
import { copyBudgetFromMonth, deleteBudgetData, detectThresholdCrossing, upsertBudgetData } from "@/domain/budget";
import type { Account, AppData, Budget } from "@/domain/types";
import type { ManualTransactionForm } from "@/domain/schemas";
import type { DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { TransactionFilters } from "@/domain/transaction-list";
import { useRepository } from "./provider";
import { queryKeys } from "./query-keys";
import type { UserSettings } from "@/domain/user-settings";
import type { SharedLink } from "@/domain/shared-view";

export function useSharedLinks() {
  const repository = useRepository();
  return useQuery({ queryKey: ["shared-links"], queryFn: () => repository.getSharedLinks() });
}

export function useSaveSharedLinks() {
  const repository = useRepository();
  const client = useQueryClient();
  return useMutation({ mutationFn: (links: SharedLink[]) => repository.saveSharedLinks(links), onSuccess: (saved) => { client.setQueryData(["shared-links"], saved); } });
}

export function useSharedView(token: string) {
  const repository = useRepository();
  return useQuery({ queryKey: ["shared-view", token], queryFn: () => repository.getSharedView(token), retry: false, staleTime: 0 });
}

export function useUserSettings() {
  const repository = useRepository();
  return useQuery({ queryKey: ["user-settings"], queryFn: () => repository.getSettings() });
}

export function useSaveUserSettings() {
  const repository = useRepository();
  const client = useQueryClient();
  return useMutation({
    mutationFn: (settings: UserSettings) => repository.saveSettings(settings),
    onSuccess: (_, settings) => { client.setQueryData(["user-settings"], settings); },
  });
}

export function useSavePlan() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (plan: "free" | "premium") => repository.savePlan(plan),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.data() }),
  });
}

export function useImportLocalData() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repository.importLocalData(),
    onSuccess: async (result) => {
      if (result.links) queryClient.setQueryData(["shared-links"], result.links);
      await queryClient.invalidateQueries({ queryKey: queryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["user-settings"] });
      await queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });
}

async function syncData(queryClient: QueryClient, data: AppData) {
  queryClient.setQueryData(queryKeys.data(), data);
  await queryClient.invalidateQueries({ queryKey: queryKeys.all });
}

export function useRepositoryData() {
  const repository = useRepository();
  return useQuery({
    queryKey: queryKeys.data(),
    queryFn: () => repository.getData(),
  });
}

export function useMutateAppData() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (update: (data: AppData) => AppData) => {
      const before = await repository.getData();
      const next = update(before);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useTransactionPages(filters: TransactionFilters, pageSize = 20) {
  const repository = useRepository();
  return useInfiniteQuery({
    queryKey: queryKeys.transactions(filters),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => repository.listTransactions(filters, pageParam, pageSize),
    getNextPageParam: (page) => page.nextOffset ?? undefined,
  });
}

export function useUpdateTransaction() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: string; input: ManualTransactionForm }) => {
      const before = await repository.getData();
      await repository.updateTransaction(id, input);
      const data = await repository.getData();
      return { data, thresholdCrossings: detectThresholdCrossing(before, data) };
    },
    onSuccess: ({ data }) => syncData(queryClient, data),
  });
}

export function useDeleteTransaction() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string): Promise<DeletedTransactionSnapshot> => {
      return repository.deleteTransaction(id);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.all });
    },
  });
}

export function useRestoreTransaction() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (snapshot: DeletedTransactionSnapshot) => {
      await repository.restoreTransaction(snapshot);
      return repository.getData();
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useLoadDemoData() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => repository.loadDemo(),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.data(), data),
  });
}

export function useClearRepositoryData() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await repository.clearAll();
      return repository.getData();
    },
    onSuccess: (data) => queryClient.setQueryData(queryKeys.data(), data),
  });
}

export function useSaveManualTransaction() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: ManualTransactionForm | { input: ManualTransactionForm; source: "assistant" }) => {
      const input = "input" in request ? request.input : request;
      const source: "manual" | "assistant" = "input" in request ? request.source : "manual";
      const data = await repository.getData();
      const records = createManualTransactions(input, data, {
        transactionId: crypto.randomUUID(),
        feeTransactionId: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      }, source).map((item) => ({ ...item, source }));
      const next = appendManualTransactions(data, records);
      const thresholdCrossings = detectThresholdCrossing(data, next);
      await repository.saveData(next);
      return { data: next, thresholdCrossings };
    },
    onSuccess: ({ data }) => syncData(queryClient, data),
  });
}
export function useImportTransactions() {
  const repository = useRepository(), queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ inputs, batchId }: { inputs: ManualTransactionForm[]; batchId: string }) => {
      const before = await repository.getData();
      const data = await repository.importTransactions(inputs, batchId);
      return { data, batchId, thresholdCrossings: detectThresholdCrossing(before, data) };
    },
    onSuccess: ({ data }) => syncData(queryClient, data),
  });
}
export function useUndoImport() {
  const repository = useRepository(), queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (batchId: string) => {
      const data = await repository.getData();
      const next = { ...data, transactions: data.transactions.filter((tx) => tx.importBatchId !== batchId) };
      await repository.saveData(next); return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useSaveBudget() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ budget, raiseTotal = false }: { budget: Budget; raiseTotal?: boolean }) => {
      const data = await repository.getData();
      const next = upsertBudgetData(data, budget, raiseTotal);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useSaveBudgets() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (budgets: Budget[]) => {
      const data = await repository.getData();
      const next = budgets.reduce((current, budget) => upsertBudgetData(current, budget), data);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useCopyBudgets() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ from, to }: { from: string; to: string }) => {
      const data = await repository.getData();
      const next = { ...data, budgets: copyBudgetFromMonth(data.budgets, from, to) };
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useDeleteBudget() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (budgetId: string) => {
      const data = await repository.getData();
      const next = deleteBudgetData(data, budgetId);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useSaveAccount() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (account: Account) => {
      const data = await repository.getData();
      const next = saveAccountData(data, account);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}

export function useDeleteAccount() {
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (accountId: string) => {
      const data = await repository.getData();
      const next = deleteAccountData(data, accountId);
      await repository.saveData(next);
      return next;
    },
    onSuccess: (data) => syncData(queryClient, data),
  });
}
