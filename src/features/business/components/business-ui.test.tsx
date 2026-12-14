// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AgingBar, Avatar, EmptyState, EntityIcon, KpiCard, ListRow, StatusChip } from "./business-ui";

describe("Business UI primitives", () => {
  beforeEach(() => { document.documentElement.lang = "id"; });

  it("renders status as icon plus a readable label", () => {
    render(<StatusChip status="overdue" />);
    expect(screen.getByText("Terlambat")).toBeInTheDocument();
    expect(screen.getByText("Terlambat").closest(".biz-status")).toHaveClass("biz-status--danger");
  });

  it("uses initials and entity icons without decorative text", () => {
    render(<><Avatar name="Studio Lentera" /><EntityIcon kind="invoice" /></>);
    expect(screen.getByText("SL")).toBeInTheDocument();
    expect(document.querySelector(".biz-entity-icon svg")).toBeInTheDocument();
  });

  it("keeps a zero KPI quiet and exposes aging details", () => {
    render(<><KpiCard label="Piutang" amountMinor={0} quietZero /><AgingBar values={[100, 200, 300, 400]} /></>);
    expect(screen.queryByText("Rp0")).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Belum jatuh tempo/ })).toBeInTheDocument();
  });

  it("keeps empty aging neutral and omits an absent activity amount", () => {
    render(<><AgingBar values={[0, 0, 0, 0]} /><ListRow name="Penjualan dengan faktur" detail="Kas usaha" href="/journal" /></>);
    expect(document.querySelectorAll(".biz-aging__bar span")).toHaveLength(4);
    expect([...document.querySelectorAll<HTMLElement>(".biz-aging__bar span")].every((segment) => segment.style.width === "0%")).toBe(true);
    expect(screen.queryByText(/Rp0/)).not.toBeInTheDocument();
  });

  it("shows a next step in the empty state and preserves row semantics", () => {
    render(<><EmptyState title="Mulai" description="Catat penjualan pertama." /><ListRow name="Ruang Karya" detail="INV-0012" amount={850000} status="sent" href="/invoice" /></>);
    expect(screen.getByText("Mulai")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ruang Karya.*INV-0012/ })).toHaveAttribute("href", "/invoice");
  });
});
