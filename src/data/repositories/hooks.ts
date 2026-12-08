"use client";

import { useInfiniteQuery, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { appendManualTransactions, createManualTransactions } from "@/domain/manual-transactions";
import { deleteAccountData, saveAccountData } from "@/domain/account-activity";
import type { Account, AppData } from "@/domain/types";
import type { ManualTransactionForm } from "@/domain/schemas";
import type { DeletedTransactionSnapshot } from "@/domain/transaction-mutations";
import type { TransactionFilters } from "@/domain/transaction-list";
import { useRepository } from "./provider";
import { queryKeys } from "./query-keys";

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
      await repository.updateTransaction(id, input);
      return repository.getData();
    },
    onSuccess: (data) => syncData(queryClient, data),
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
    mutationFn: async (input: ManualTransactionForm) => {
      const data = await repository.getData();
      const records = createManualTransactions(input, data, {
        transactionId: crypto.randomUUID(),
        feeTransactionId: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      });
      const next = appendManualTransactions(data, records);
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
