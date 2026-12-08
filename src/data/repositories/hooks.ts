"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRepository } from "./provider";
import { queryKeys } from "./query-keys";

export function useRepositoryData() {
  const repository = useRepository();
  return useQuery({
    queryKey: queryKeys.data(),
    queryFn: () => repository.getData(),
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
