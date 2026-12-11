// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { ManualTransactionForm } from "./manual-transaction-form";

const mocks = vi.hoisted(() => ({
  saveTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  routerBack: vi.fn(),
  routerReplace: vi.fn(),
  mutateData: vi.fn(),
}));

vi.mock("next/link", () => ({ default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props}>{children}</a> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: mocks.routerBack, replace: mocks.routerReplace }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));
vi.mock("@/data/repositories/hooks", () => ({ useSaveManualTransaction: () => ({ mutateAsync: mocks.saveTransaction, isPending: false }), useUpdateTransaction: () => ({ mutateAsync: mocks.updateTransaction, isPending: false }), useMutateAppData: () => ({ mutateAsync: mocks.mutateData, isPending: false }) }));

const data = createDemoData("2026-12-08");

afterEach(cleanup);
beforeEach(() => { mocks.saveTransaction.mockReset().mockResolvedValue(data); mocks.updateTransaction.mockReset().mockResolvedValue(data); mocks.mutateData.mockReset().mockImplementation(async (update) => update(data)); mocks.routerBack.mockReset(); });

describe("ManualTransactionForm", () => {
  it("validates and submits an expense", async () => {
    render(<ManualTransactionForm data={data} today="2026-12-08" />);
    const amount = screen.getByRole("textbox", { name: "Nominal transaksi" });
    fireEvent.change(amount, { target: { value: "Rp25.000" } });
    fireEvent.change(screen.getByLabelText("Merchant"), { target: { value: "Warung" } });
    const submit = screen.getByRole("button", { name: "Simpan transaksi" });
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(mocks.saveTransaction).toHaveBeenCalledOnce());
    expect(mocks.saveTransaction.mock.calls[0]?.[0]).toMatchObject({ type: "expense", amountMinor: 25_000, merchant: "Warung" });
    expect(mocks.routerBack).toHaveBeenCalledOnce();
  });

  it("switches to income and submits its selected category", async () => {
    render(<ManualTransactionForm data={data} today="2026-12-08" />);
    fireEvent.click(screen.getByRole("button", { name: "Pemasukan" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nominal transaksi" }), { target: { value: "Rp100.000" } });
    fireEvent.change(screen.getByLabelText("Sumber pemasukan"), { target: { value: "Freelance" } });
    fireEvent.click(screen.getByRole("button", { name: "Kategori" }));
    fireEvent.click(screen.getByRole("option", { name: /Lainnya/ }));
    const submit = screen.getByRole("button", { name: "Simpan transaksi" });
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(mocks.saveTransaction).toHaveBeenCalledOnce());
    expect(mocks.saveTransaction.mock.calls[0]?.[0]).toMatchObject({ type: "income", amountMinor: 100_000, categoryId: "inc-other" });
  });

  it("shows an error and blocks transfer to the same account", async () => {
    render(<ManualTransactionForm data={data} today="2026-12-08" />);
    fireEvent.click(screen.getByRole("button", { name: "Transfer" }));
    fireEvent.click(screen.getByRole("button", { name: "Akun tujuan" }));
    fireEvent.click(screen.getByRole("option", { name: /Tabungan utama/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Simpan transaksi" })).toBeDisabled());
    expect(screen.getAllByText("Akun tujuan harus berbeda dari akun asal.").length).toBeGreaterThan(0);
    expect(mocks.saveTransaction).not.toHaveBeenCalled();
  });

  it("creates and selects a custom category from the picker", async () => {
    render(<ManualTransactionForm data={data} today="2026-12-08" />);
    fireEvent.click(screen.getByRole("button", { name: "Kategori" }));
    fireEvent.click(screen.getByRole("button", { name: "Buat kategori" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nama kategori baru" }), { target: { value: "Kelas musik" } });
    fireEvent.click(screen.getByRole("button", { name: "Simpan kategori" }));
    await waitFor(() => expect(mocks.mutateData).toHaveBeenCalledOnce());
    expect(mocks.mutateData.mock.calls[0]?.[0](data).categories).toContainEqual(expect.objectContaining({ name: "Kelas musik", kind: "expense", colorGroup: "other" }));
  });

  it("suggests the most recently used category for the same merchant", () => {
    const previous = { ...data.transactions.find((item) => item.type === "expense")!, id: "merchant-history", merchant: "Warung Uji", categoryId: "exp-coffee", date: "2026-12-08" };
    render(<ManualTransactionForm data={{ ...data, transactions: [...data.transactions, previous] }} today="2026-12-08" />);
    fireEvent.change(screen.getByLabelText("Merchant"), { target: { value: "Warung Uji" } });
    fireEvent.click(screen.getByRole("button", { name: "Pakai Kopi & jajan lagi untuk Warung Uji" }));
    expect(document.querySelector<HTMLInputElement>('input[name="categoryId"]')?.value).toBe("exp-coffee");
  });
});
