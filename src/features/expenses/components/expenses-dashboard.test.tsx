// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { expenseReport, monthRange, moveExpenseMonth } from "@/domain/expense-analytics";
import { jakartaDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { ExpensesDashboard } from "./expenses-dashboard";
import { ExpensesPreview } from "./expenses-preview";

const mocks = vi.hoisted(() => ({
  query: { data: null as unknown, isPending: false, isError: false, refetch: vi.fn() },
  replace: vi.fn(),
  push: vi.fn(),
  params: new URLSearchParams(),
}));
const demoData = createDemoData(jakartaDate());

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) =>
    <a href={href} {...props}>{children}</a>,
}));
vi.mock("next/navigation", () => ({
  useSearchParams: () => mocks.params,
  usePathname: () => "/expenses",
  useRouter: () => ({ replace: mocks.replace, push: mocks.push }),
}));
vi.mock("next/dynamic", () => ({
  default: () => function ChartMock({ data }: { data?: { label: string }[] }) {
    return <div data-testid="chart-mock">{data?.[0]?.label ?? "Diagram"}</div>;
  },
}));
vi.mock("@/data/repositories/hooks", () => ({
  useRepositoryData: () => mocks.query,
}));

afterEach(cleanup);
beforeEach(() => {
  mocks.query = { data: demoData, isPending: false, isError: false, refetch: vi.fn() };
  mocks.params = new URLSearchParams();
  mocks.replace.mockReset();
  mocks.push.mockReset();
});

describe("expenses dashboard", () => {
  it("shows the selected month total, trend, and category summary", () => {
    render(<ExpensesDashboard />);
    const expected = expenseReport(demoData, jakartaDate().slice(0, 7));
    expect(screen.getByRole("heading", { name: "Pengeluaran" })).toBeInTheDocument();
    expect(screen.getByText(formatMoney(expected.totalMinor, "IDR"))).toBeInTheDocument();
    expect(screen.getAllByTestId("chart-mock")).toHaveLength(2);
    expect(screen.getAllByText(/Terbesar:/)).toHaveLength(2);
  });

  it("updates the period, account filter, and breakdown tab in the URL", () => {
    render(<ExpensesDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Bulan sebelumnya" }));
    expect(mocks.replace).toHaveBeenCalledWith("/expenses?month=" + moveExpenseMonth(jakartaDate().slice(0, 7), -1), { scroll: false });
    fireEvent.click(screen.getByRole("button", { name: "Akun pengeluaran" }));
    fireEvent.click(screen.getByRole("option", { name: /Wise USD/ }));
    expect(mocks.replace).toHaveBeenLastCalledWith("/expenses?account=acc-wise", { scroll: false });
    fireEvent.keyDown(screen.getByRole("tab", { name: "Kategori" }), { key: "ArrowRight" });
    fireEvent.keyDown(screen.getByRole("tab", { name: "Akun" }), { key: "ArrowRight" });
    expect(mocks.replace).toHaveBeenLastCalledWith("/expenses?tab=merchant", { scroll: false });
  });

  it("links breakdown rows to transaction list filters and selected month dates", () => {
    mocks.params = new URLSearchParams("tab=merchant");
    render(<ExpensesDashboard />);
    const row = screen.getByRole("link", { name: /Spotify/ });
    const params = new URL(row.getAttribute("href")!, "http://flowt.test").searchParams;
    expect(params.get("from")).toBe(monthRange(jakartaDate().slice(0, 7)).startDate);
    expect(params.get("to")).toBe(monthRange(jakartaDate().slice(0, 7)).endDate);
    expect(params.get("merchant")).toBe("spotify");
    cleanup();
    mocks.params = new URLSearchParams("tab=account");
    render(<ExpensesDashboard />);
    expect(screen.getByRole("link", { name: /Wise USD/ })).toHaveAttribute("href", expect.stringContaining("account=acc-wise"));
  });

  it("shows loading, retry, and explicit empty states", () => {
    mocks.query = { data: null, isPending: true, isError: false, refetch: vi.fn() };
    const loading = render(<ExpensesDashboard />);
    expect(screen.getByRole("status", { name: "Memuat pengeluaran" })).toBeInTheDocument();
    loading.unmount();

    mocks.query = { data: null, isPending: false, isError: true, refetch: vi.fn() };
    const error = render(<ExpensesDashboard />);
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(mocks.query.refetch).toHaveBeenCalledOnce();
    error.unmount();

    mocks.params = new URLSearchParams("month=2025-01");
    mocks.query = { data: demoData, isPending: false, isError: false, refetch: vi.fn() };
    render(<ExpensesDashboard />);
    expect(screen.getByRole("heading", { name: "Belum ada pengeluaran" })).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
  });

  it("renders the loading, error, and empty preview states", () => {
    const loading = render(<ExpensesPreview state="loading" />);
    expect(screen.getByRole("status", { name: "Memuat pengeluaran" })).toBeInTheDocument();
    loading.unmount();
    const error = render(<ExpensesPreview state="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Pengeluaran belum bisa dimuat");
    fireEvent.click(screen.getByRole("button", { name: "Coba lagi" }));
    expect(screen.getByRole("status", { name: "Memuat pengeluaran" })).toBeInTheDocument();
    error.unmount();
    render(<ExpensesPreview state="empty" />);
    expect(screen.getByText("Belum ada pengeluaran")).toBeInTheDocument();
  });
});
