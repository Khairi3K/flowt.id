import { describe, expect, it } from "vitest";
import { createDemoData } from "@/data/seed/demo";
import { financialReport } from "./financial-report";

describe("financial report", () => {
  it("filters by month and account, excludes transfers and keeps fee expenses", () => {
    const data = createDemoData("2026-12-08");
    data.transactions = [];
    data.transactions.push(
      { id: "report-income", accountId: "acc-bca", type: "income", amountMinor: 250_000, currency: "IDR", date: "2026-12-03", createdAt: "2026-12-03T00:00:00.000Z", merchant: "Gaji", categoryId: "inc-salary", note: "" },
      { id: "report-expense", accountId: "acc-bca", type: "expense", amountMinor: 30_000, currency: "IDR", date: "2026-12-04", createdAt: "2026-12-04T00:00:00.000Z", merchant: "Admin", categoryId: "exp-other", note: "" },
      { id: "report-transfer", accountId: "acc-bca", type: "transfer", amountMinor: 100_000, currency: "IDR", date: "2026-12-04", createdAt: "2026-12-04T00:00:00.000Z", merchant: "Transfer", categoryId: null, note: "", fromAccountId: "acc-bca", toAccountId: "acc-mandiri" },
      { id: "owner-flow", accountId: "acc-bca", type: "expense", amountMinor: 50_000, currency: "IDR", date: "2026-12-05", createdAt: "2026-12-05T00:00:00.000Z", merchant: "Setoran modal", categoryId: null, note: "", ownerFlow: "contribution", ownerFlowId: "owner-event" },
    );
    const report = financialReport(data, { month: "2026-12", accountId: "acc-bca" });
    expect(report.incomeMinor).toBe(250_000);
    expect(report.expenseMinor).toBe(30_000);
    expect(report.netMinor).toBe(220_000);
    expect(report.incomeByCategory[0]?.name).toBe("Gaji");
    expect(financialReport(data, { month: "2026-11", accountId: "acc-bca" }).incomeMinor).toBe(0);
  });
  it("reports a six month trend and global balance sheet in IDR", () => {
    const report = financialReport(createDemoData(), { month: "2026-12" });
    expect(report.trend).toHaveLength(6);
    expect(report.currency).toBe("IDR");
    expect(report.netWorthIdr).toBe(report.assetsIdr - report.liabilitiesIdr);
    expect(report.rateDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it("uses the selected account currency and converts combined values through dated rates", () => {
    const data = createDemoData("2026-12-08"); data.transactions = [];
    data.transactions.push({ id: "usd-income", accountId: "acc-wise", type: "income", amountMinor: 250, currency: "USD", date: "2026-12-08", createdAt: "2026-12-08T00:00:00.000Z", merchant: "USD", categoryId: "inc-salary", note: "" });
    expect(financialReport(data, { month: "2026-12", accountId: "acc-wise" }).incomeMinor).toBe(250);
    expect(financialReport(data, { month: "2026-12" }).incomeMinor).toBe(39_750);
    expect(financialReport(data, { month: "2026-12" }).rateDate).toBe("2026-12-08");
  });
});
