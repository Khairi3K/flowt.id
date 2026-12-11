// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { TransactionRow } from "./transaction-row";
import { TransactionFiltersBar, TransactionTypeChips } from "./transaction-filters";
import { TransactionListPage } from "./transaction-list-page";
import { TransactionDetailPage } from "./transaction-detail-page";

const mocks = vi.hoisted(() => ({
  dataQuery: { data: null as unknown, isPending: false, isError: false, refetch: vi.fn() },
  pages: { data: null as unknown, isPending: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn() },
  params: new URLSearchParams(),
  replace: vi.fn(),
  deleteTransaction: vi.fn(),
  restoreTransaction: vi.fn(),
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props}>{children}</a> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: mocks.replace, back: vi.fn() }), usePathname: () => "/transactions", useSearchParams: () => mocks.params }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));
vi.mock("@/components/ui/responsive-dialog", () => ({ ResponsiveDialog: ({ open, title, children }: { open: boolean; title: string; children: React.ReactNode }) => open ? <section role="dialog" aria-label={title}>{children}</section> : null }));
vi.mock("@/data/repositories/hooks", () => ({ useRepositoryData: () => mocks.dataQuery, useTransactionPages: () => mocks.pages, useDeleteTransaction: () => ({ mutateAsync: mocks.deleteTransaction, isPending: false }), useRestoreTransaction: () => ({ mutateAsync: mocks.restoreTransaction }), useSaveManualTransaction: () => ({ mutateAsync: vi.fn(), isPending: false }), useUpdateTransaction: () => ({ mutateAsync: vi.fn(), isPending: false }), useMutateAppData: () => ({ mutateAsync: vi.fn(), isPending: false }) }));
const data = createDemoData("2026-12-08");

function resetMocks() {
  mocks.dataQuery = { data, isPending: false, isError: false, refetch: vi.fn() };
  mocks.pages = { data: { pages: [{ items: [data.transactions.toSorted((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))[0]!], total: 1, nextOffset: null }] }, isPending: false, isError: false, hasNextPage: false, isFetchingNextPage: false, fetchNextPage: vi.fn(), refetch: vi.fn() };
  mocks.params = new URLSearchParams();
  mocks.replace.mockReset();
}
afterEach(() => { cleanup(); vi.useRealTimers(); });
beforeEach(resetMocks);

describe("transaction components", () => {
  it("renders income, expense, and transfer rows with the right names and signs", () => {
    const expense = data.transactions.find((item) => item.type === "expense")!;
    const income = data.transactions.find((item) => item.type === "income")!;
    const transfer = data.transactions.find((item) => item.type === "transfer")!;
    const { rerender } = render(<TransactionRow transaction={expense} accounts={data.accounts} categories={data.categories} />);
    expect(screen.getByText(/−Rp/)).toBeTruthy();
    rerender(<TransactionRow transaction={income} accounts={data.accounts} categories={data.categories} />);
    expect(screen.getByText(/\+Rp/)).toBeTruthy();
    rerender(<TransactionRow transaction={transfer} accounts={data.accounts} categories={data.categories} />);
    expect(screen.getByText("Dari Tabungan utama")).toBeTruthy();
    expect(screen.getByText("Ke Dana bulanan")).toBeTruthy();
  });

  it("shows grouped history and applies URL search and filter chips", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T12:00:00+07:00"));
    render(<TransactionListPage />);
    expect(screen.getByRole("heading", { name: "Transaksi" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 2, name: "Kemarin" })).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: "Cari transaksi" }), { target: { value: "GoFood" } });
    fireEvent.submit(screen.getByRole("textbox", { name: "Cari transaksi" }).closest("form")!);
    expect(mocks.replace).toHaveBeenCalledWith("/transactions?q=GoFood", { scroll: false });
  });

  it("shows loading, error, empty, and no-filter-results states", () => {
    mocks.dataQuery = { data: null, isPending: true, isError: false, refetch: vi.fn() };
    mocks.pages = { ...mocks.pages, data: null, isPending: true };
    const { rerender } = render(<TransactionListPage />);
    expect(screen.getByRole("status", { name: "Memuat transaksi" })).toBeTruthy();

    mocks.dataQuery = { data, isPending: false, isError: true, refetch: vi.fn() };
    mocks.pages = { ...mocks.pages, isPending: false, isError: true };
    rerender(<TransactionListPage />);
    expect(screen.getByRole("alert").textContent).toContain("belum bisa dimuat");

    const emptyData = { ...data, transactions: [] };
    mocks.dataQuery = { data: emptyData, isPending: false, isError: false, refetch: vi.fn() };
    mocks.pages = { ...mocks.pages, data: { pages: [{ items: [], total: 0, nextOffset: null }] }, isError: false };
    rerender(<TransactionListPage />);
    expect(screen.getByText("Belum ada transaksi")).toBeTruthy();

    mocks.dataQuery = { data, isPending: false, isError: false, refetch: vi.fn() };
    mocks.pages = { ...mocks.pages, data: { pages: [{ items: [], total: 0, nextOffset: null }] } };
    mocks.params = new URLSearchParams("q=tak-ada");
    rerender(<TransactionListPage />);
    expect(screen.getByText("Tidak ada hasil")).toBeTruthy();
  });

  it("shows every detail field and reuses the manual form with a locked type", () => {
    const transaction = data.transactions.find((item) => item.type === "expense" && item.merchant)!;
    mocks.dataQuery = { data: { ...data, transactions: [transaction] }, isPending: false, isError: false, refetch: vi.fn() };
    render(<TransactionDetailPage transactionId={transaction.id} />);
    expect(screen.getByRole("heading", { name: "Detail transaksi" })).toBeTruthy();
    expect(screen.getByText(transaction.merchant)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ubah" }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Jenis transaksi tidak dapat diubah setelah dibuat.")).toBeTruthy();
    expect(screen.queryByRole("group", { name: "Jenis transaksi" })).toBeNull();
  });
});

describe("transaction filter chips", () => {
  it("removes one active chip and resets all filters", () => {
    const onApply = vi.fn();
    const onReset = vi.fn();
    render(<><TransactionTypeChips filters={{ type: "expense", account: "acc-bca" }} onApply={onApply} /><TransactionFiltersBar filters={{ type: "expense", account: "acc-bca" }} accounts={data.accounts} categories={data.categories} onApply={onApply} onReset={onReset} /></>);
    expect(screen.getByRole("group", { name: "Filter jenis transaksi" }).querySelector('[aria-pressed="true"]')?.textContent).toBe("Pengeluaran");
    expect(screen.getByText("Tabungan utama")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Semua" }));
    expect(onApply).toHaveBeenCalledWith({ account: "acc-bca" });
    fireEvent.click(screen.getByRole("button", { name: "Hapus filter Tabungan utama" }));
    expect(onApply).toHaveBeenLastCalledWith({ type: "expense" });
    fireEvent.click(screen.getByRole("button", { name: "Reset semua" }));
    expect(onReset).toHaveBeenCalledOnce();
  });
});
