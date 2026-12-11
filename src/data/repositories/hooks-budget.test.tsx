// @vitest-environment jsdom
import { cleanup, renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import type { AppData } from "@/domain/types";
import { LocalRepository } from "./local";
import { RepositoryProvider } from "./provider";
import { useCopyBudgets, useDeleteBudget, useRepositoryData, useSaveBudget } from "./hooks";

let repositoryData: AppData;
beforeEach(() => {
  repositoryData = createDemoData("2026-12-08");
  vi.spyOn(LocalRepository.prototype, "getData").mockImplementation(async () => structuredClone(repositoryData));
  vi.spyOn(LocalRepository.prototype, "saveData").mockImplementation(async (data) => { repositoryData = structuredClone(data); });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return <QueryClientProvider client={client}><RepositoryProvider>{children}</RepositoryProvider></QueryClientProvider>;
}

describe("budget repository hooks", () => {
  it("saves an allocation, copies it across months, and removes it", async () => {
    const data = createDemoData("2026-12-08");
    data.budgets = [{ id: "dec-total", month: "2026-12", categoryId: null, limitMinor: 1_000_000, currency: "IDR" }];
    repositoryData = data;
    const { result } = renderHook(() => ({ save: useSaveBudget(), copy: useCopyBudgets(), remove: useDeleteBudget(), data: useRepositoryData() }), { wrapper });

    await act(async () => { await result.current.save.mutateAsync({ budget: { id: "dec-food", month: "2026-12", categoryId: "exp-dining", limitMinor: 300_000, currency: "IDR" } }); });
    await waitFor(() => expect(result.current.data.data?.budgets.some((item) => item.categoryId === "exp-dining" && item.month === "2026-12")).toBe(true));

    await act(async () => { await result.current.copy.mutateAsync({ from: "2026-12", to: "2027-01" }); });
    await waitFor(() => expect(result.current.data.data?.budgets.filter((item) => item.month === "2027-01")).toHaveLength(2));
    await act(async () => { await result.current.remove.mutateAsync("budget-2027-01-exp-dining"); });
    await waitFor(() => expect(result.current.data.data?.budgets.some((item) => item.id === "budget-2027-01-exp-dining")).toBe(false));
  });

  it("refuses a category allocation that exceeds the monthly total", async () => {
    const data = createDemoData();
    data.budgets = [{ id: "dec-total", month: "2026-12", categoryId: null, limitMinor: 100_000, currency: "IDR" }];
    repositoryData = data;
    const { result } = renderHook(() => useSaveBudget(), { wrapper });
    await expect(result.current.mutateAsync({ budget: { id: "dec-food", month: "2026-12", categoryId: "exp-dining", limitMinor: 150_000, currency: "IDR" } })).rejects.toThrow(/Total alokasi/);
  });
});
