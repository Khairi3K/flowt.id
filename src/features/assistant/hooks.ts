"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRepository } from "@/data/repositories/provider";
import { planLimit } from "@/domain/plan";
import type { ConversationRecord } from "./types";
export const assistantQuotaLimit = planLimit("free", "assistantMessages") ?? 10;
export function useConversations() {
  const repository = useRepository();
  return useQuery({ queryKey: ["conversations"], queryFn: () => repository.listConversations() });
}
export function useSaveConversation() {
  const repository = useRepository(), client = useQueryClient();
  return useMutation({ mutationFn: (item: ConversationRecord) => repository.saveConversation(item), onSuccess: () => client.invalidateQueries({ queryKey: ["conversations"] }) });
}
export function useRemoveConversation() {
  const repository = useRepository(), client = useQueryClient();
  return useMutation({ mutationFn: (id: string) => repository.removeConversation(id), onSuccess: () => client.invalidateQueries({ queryKey: ["conversations"] }) });
}
export function useRenameConversation() {
  const repository = useRepository(), client = useQueryClient();
  return useMutation({ mutationFn: ({ id, title }: { id: string; title: string }) => repository.renameConversation(id, title), onSuccess: () => client.invalidateQueries({ queryKey: ["conversations"] }) });
}
export function useAssistantQuota(today: string) {
  const repository = useRepository();
  return useQuery({ queryKey: ["assistant-quota", today], queryFn: () => repository.assistantQuota(today), staleTime: 0 });
}
export function useConsumeAssistantQuota(today: string) {
  const repository = useRepository(), client = useQueryClient();
  return useMutation({ mutationFn: () => repository.consumeAssistantQuota(today, assistantQuotaLimit), onSuccess: (count) => client.setQueryData(["assistant-quota", today], count ?? assistantQuotaLimit) });
}
