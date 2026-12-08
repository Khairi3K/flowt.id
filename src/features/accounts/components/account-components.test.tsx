// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { AccountDetail } from "./account-detail";
import { AccountForm } from "./account-form";

const mocks = vi.hoisted(() => ({
  saveAccount: vi.fn(),
  deleteAccount: vi.fn(),
  routerBack: vi.fn(),
  routerReplace: vi.fn(),
  data: null as unknown,
}));

vi.mock("next/link", () => ({ default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={href} {...props}>{children}</a> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ back: mocks.routerBack, replace: mocks.routerReplace }) }));
vi.mock("@/data/repositories/hooks", () => ({
  useSaveAccount: () => ({ mutateAsync: mocks.saveAccount, isPending: false }),
  useDeleteAccount: () => ({ mutateAsync: mocks.deleteAccount, isPending: false }),
  useRepositoryData: () => ({ data: mocks.data, isPending: false, isError: false, refetch: vi.fn() }),
}));
vi.mock("@/components/ui/responsive-dialog", () => ({ ResponsiveDialog: () => null }));

const data = createDemoData("2026-12-08");
const institutions = [{ id: "other", name: "Lainnya", monogram: "OT" }, { id: "bca", name: "BCA", monogram: "BC" }];

afterEach(cleanup);
beforeEach(() => {
  mocks.saveAccount.mockReset().mockResolvedValue(data);
  mocks.deleteAccount.mockReset();
  mocks.routerReplace.mockReset();
  mocks.data = data;
});

describe("account components", () => {
  it("validates and submits account details", async () => {
    render(<AccountForm institutions={institutions} />);
    expect(screen.getByRole("button", { name: "Simpan akun" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Nama akun"), { target: { value: "Dompet baru" } });
    fireEvent.change(screen.getByRole("textbox", { name: "Saldo awal" }), { target: { value: "Rp500.000" } });
    const submit = screen.getByRole("button", { name: "Simpan akun" });
    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);
    await waitFor(() => expect(mocks.saveAccount).toHaveBeenCalledOnce());
    expect(mocks.saveAccount.mock.calls[0]?.[0]).toMatchObject({ name: "Dompet baru", openingBalanceMinor: 500_000, currency: "IDR" });
  });

  it("shows the per-account balance, totals, history, and deletion rule", () => {
    render(<AccountDetail accountId="acc-bca" institutions={institutions} />);
    expect(screen.getByText("Saldo saat ini")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Ringkasan akun" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Riwayat transaksi" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hapus" })).toBeDisabled();
    expect(screen.getByText("Akun yang memiliki riwayat transaksi tidak dapat dihapus.")).toBeInTheDocument();
  });
});
