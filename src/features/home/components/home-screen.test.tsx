// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { accountBalance, totalBalanceIdr } from "@/domain/balances";
import { formatMoney } from "@/lib/money";
import {
  AccountList,
  BalanceSummary,
  HomeScreen,
  MonthlySummaryCards,
} from "./home-screen";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/data/repositories/business-hooks", () => ({
  useBusinessDataset: () => ({ data: { activeWorkspaceId: null, workspaces: [] } }),
  useSetActiveBusiness: () => ({ mutate: vi.fn() }),
}));

afterEach(cleanup);

describe("home components", () => {
  it("renders the balance card and each account with its calculated balance", () => {
    const data = createDemoData("2026-12-08");
    const accounts = data.accounts.map((account) => ({
      ...account,
      balanceMinor: accountBalance(account, data.transactions),
    }));

    render(<AccountList accounts={accounts} />);
    expect(screen.getByRole("heading", { name: "Akun" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tabungan utama/ })).toHaveAttribute(
      "href",
      "/accounts/acc-bca",
    );
    expect(screen.getAllByText("BC")).toHaveLength(2);
  });

  it("shows income and expense summaries", () => {
    render(<MonthlySummaryCards incomeMinor={9_250_000} expenseMinor={1_250_000} />);
    expect(screen.getByText("Pemasukan")).toBeInTheDocument();
    expect(screen.getByText("Pengeluaran")).toBeInTheDocument();
    expect(screen.getByLabelText("+Rp9.250.000")).toBeInTheDocument();
    expect(screen.getByLabelText(/Rp1\.250\.000/)).toBeInTheDocument();
  });

  it("renders the combined IDR balance and foreign exchange date", () => {
    const data = createDemoData("2026-12-08");
    render(<BalanceSummary data={data} today="2026-12-08" />);
    expect(screen.getByRole("region", { name: "Total saldo" })).toBeInTheDocument();
    expect(
      screen.getByLabelText(formatMoney(totalBalanceIdr(data.accounts, data.transactions, data.rates))),
    ).toBeInTheDocument();
    expect(screen.getByText("Kurs per 8 Desember 2026")).toBeInTheDocument();
  });

  it("renders loading, error and empty states with their actions", () => {
    const data = createDemoData("2026-12-08");
    const empty = {
      ...data,
      accounts: [],
      transactions: [],
      budgets: [],
      bills: [],
    };
    const onLoadDemo = vi.fn();
    const onRetry = vi.fn();

    const loading = render(<HomeScreen status="loading" today="2026-12-08" />);
    expect(screen.getByRole("status", { name: "Memuat ringkasan keuangan" })).toBeInTheDocument();
    loading.unmount();

    const error = render(<HomeScreen status="error" today="2026-12-08" onRetry={onRetry} />);
    screen.getByRole("button", { name: "Coba lagi" }).click();
    expect(onRetry).toHaveBeenCalledOnce();
    error.unmount();

    render(<HomeScreen status="success" data={empty} today="2026-12-08" onLoadDemo={onLoadDemo} />);
    expect(screen.getByText("Belum ada data keuangan")).toBeInTheDocument();
    screen.getByRole("button", { name: "Muat data demo" }).click();
    expect(onLoadDemo).toHaveBeenCalledOnce();
    expect(screen.getByRole("link", { name: "Tambah akun" })).toHaveAttribute("href", "/accounts/new");
  });
});
