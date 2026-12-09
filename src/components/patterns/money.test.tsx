// @vitest-environment jsdom
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { Money } from "./money";
import { useUiStore } from "@/stores/ui-store";

describe("Money", () => {
  beforeEach(() => useUiStore.setState({ balancesHidden: false }));
  it("formats values with the shared money helper", () => {
    render(<Money amountMinor={1_000_000} />);
    expect(screen.getByLabelText("Rp1.000.000")).toBeInTheDocument();
  });
  it("hides balances and exposes a safe accessible label", () => {
    render(<Money amountMinor={1_000_000} />);
    act(() => useUiStore.setState({ balancesHidden: true }));
    expect(screen.getByLabelText("Saldo disembunyikan")).toHaveTextContent(/Rp/);
  });
  it("formats negative amounts and keeps tabular figures", () => {
    render(<Money amountMinor={-1_234} />);
    expect(screen.getByLabelText(/Rp1\.234/)).toHaveClass("tabular-nums");
  });
  it("shows a plus sign when requested for a positive amount", () => {
    render(<Money amountMinor={1_234} showSign />);
    expect(screen.getByText("+")).toBeInTheDocument();
  });
});
