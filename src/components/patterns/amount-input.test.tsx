// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AmountInput } from "./amount-input";

describe("AmountInput", () => {
  it("accepts pasted grouped rupiah and emits integer minor units", () => {
    const onValueChange = vi.fn();
    render(<AmountInput valueMinor={0} onValueChange={onValueChange} />);
    fireEvent.change(
      screen.getByRole("textbox", { name: "Nominal transaksi" }),
      { target: { value: "1.500.000" } },
    );
    expect(onValueChange).toHaveBeenLastCalledWith(1_500_000);
  });
  it("adds digits, handles backspace, and rejects digits over the limit", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <AmountInput
        valueMinor={0}
        onValueChange={onValueChange}
        maxDigits={2}
        showKeypad
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    expect(onValueChange).toHaveBeenLastCalledWith(12);
    fireEvent.click(screen.getByRole("button", { name: "Hapus satu digit" }));
    expect(onValueChange).toHaveBeenLastCalledWith(1);
    rerender(
      <AmountInput
        valueMinor={0}
        onValueChange={onValueChange}
        maxDigits={2}
        showKeypad
      />,
    );
    fireEvent.change(
      screen.getByRole("textbox", { name: "Nominal transaksi" }),
      { target: { value: "123" } },
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Maksimum 2 digit");
  });
});
