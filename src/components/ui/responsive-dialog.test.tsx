// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResponsiveDialog } from "./responsive-dialog";

function setMobile(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((media: string) => ({
      matches,
      media,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}
describe("ResponsiveDialog", () => {
  it("uses a bottom sheet on a phone and closes with Escape", () => {
    setMobile(true);
    const onOpenChange = vi.fn();
    render(
      <ResponsiveDialog open onOpenChange={onOpenChange} title="Pilih akun">
        Daftar akun
      </ResponsiveDialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Pilih akun" });
    expect(dialog).toHaveClass("bottom-0");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it("uses a centered dialog on wider screens", () => {
    setMobile(false);
    render(
      <ResponsiveDialog open onOpenChange={vi.fn()} title="Pilih akun">
        Daftar akun
      </ResponsiveDialog>,
    );
    expect(screen.getByRole("dialog", { name: "Pilih akun" })).toHaveClass(
      "left-1/2",
    );
  });
});
