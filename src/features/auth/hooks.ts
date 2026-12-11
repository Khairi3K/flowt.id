"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { OnboardingRouteState } from "@/domain/auth-routing";
import type { AuthSession } from "@/domain/types";
import { useAuthClient } from "@/data/auth/provider";
import { useRepository } from "@/data/repositories/provider";
import { queryKeys } from "@/data/repositories/query-keys";
import type { LoginInput, RegisterInput } from "@/data/auth/types";

export const authQueryKeys = {
  session: ["auth", "session"] as const,
  onboarding: ["auth", "onboarding"] as const,
};

export function useAuthSession() {
  const client = useAuthClient();
  return useQuery({
    queryKey: authQueryKeys.session,
    queryFn: () => client.getSession(),
    staleTime: Infinity,
  });
}

export function useOnboardingState() {
  const client = useAuthClient();
  return useQuery<OnboardingRouteState>({
    queryKey: authQueryKeys.onboarding,
    queryFn: async () => ({ complete: await client.getOnboardingComplete(), nextPath: null }),
    staleTime: Infinity,
  });
}

export function useCompleteOnboarding() {
  const client = useAuthClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (nextPath: string) => {
      await client.completeOnboarding();
      return nextPath;
    },
    onSuccess: (nextPath) => {
      queryClient.setQueryData<OnboardingRouteState>(authQueryKeys.onboarding, {
        complete: true,
        nextPath,
      });
    },
  });
}

export function useRegister() {
  const client = useAuthClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterInput) => client.register(input),
    onSuccess: (session: AuthSession) => { queryClient.clear(); queryClient.setQueryData(authQueryKeys.session, session); },
  });
}

export function useLogin() {
  const client = useAuthClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => client.login(input),
    onSuccess: (session: AuthSession) => { queryClient.clear(); queryClient.setQueryData(authQueryKeys.session, session); },
  });
}

export function useDemoLogin() {
  const client = useAuthClient();
  const repository = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const session = await client.loginDemo();
      const currentData = await repository.getData();
      const data = currentData.accounts.length > 0
        ? currentData
        : await repository.loadDemo();
      return { session, data };
    },
    onSuccess: ({ session, data }) => {
      queryClient.clear();
      queryClient.setQueryData(authQueryKeys.session, session);
      queryClient.setQueryData(queryKeys.data(), data);
    },
  });
}

export function useLogout() {
  const client = useAuthClient();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => client.logout(),
    onSuccess: () => { queryClient.clear(); queryClient.setQueryData(authQueryKeys.session, null); },
  });
}

export function useRequestPasswordReset() {
  const client = useAuthClient();
  return useMutation({ mutationFn: (email: string) => client.requestPasswordReset(email) });
}
