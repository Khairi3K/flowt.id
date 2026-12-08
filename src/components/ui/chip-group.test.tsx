// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { ChipGroup } from "./chip-group";

function MultiSelect() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <ChipGroup
      label="Filter akun"
      options={[
        { value: "bank", label: "Bank" },
        { value: "wallet", label: "E-Wallet" },
      ]}
      selectionMode="multiple"
      value={value}
      onValueChange={(next) => setValue(Array.isArray(next) ? next : [next])}
    />
  );
}
describe("ChipGroup", () => {
  it("supports single and multiple selection states", () => {
    const onValueChange = vi.fn();
    render(
      <ChipGroup
        label="Filter akun"
        options={[
          { value: "all", label: "Semua" },
          { value: "bank", label: "Bank" },
        ]}
        value="all"
        onValueChange={onValueChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Bank" }));
    expect(onValueChange).toHaveBeenCalledWith("bank");
  });
  it("toggles selected chips in multi-select mode", () => {
    render(<MultiSelect />);
    const bank = screen.getByRole("button", { name: "Bank" });
    fireEvent.click(bank);
    expect(bank).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(bank);
    expect(bank).toHaveAttribute("aria-pressed", "false");
  });
});
