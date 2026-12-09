// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModelPicker } from "./model-picker";

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

describe("ModelPicker", () => {
  it("opens, selects the free model, and closes", () => {
    const onSelect = vi.fn();
    render(<ModelPicker modelId="flowt-4-5" premium={false} disabled={false} onSelect={onSelect} />);
    const trigger = screen.getByRole("button", { name: /Pilih model Flowt/ });

    fireEvent.click(trigger);
    expect(screen.getByRole("option", { name: /Flowt 4\.5/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("option", { name: /Flowt 4\.5/ }));

    expect(onSelect).toHaveBeenCalledWith("flowt-4-5");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps a locked model in the picker and can close it with Escape", () => {
    render(<ModelPicker modelId="flowt-4-5" premium={false} disabled={false} onSelect={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: /Pilih model Flowt/ }));
    fireEvent.click(screen.getByRole("option", { name: /Flowt 5\.0/ }));

    expect(screen.getByRole("heading", { name: "Flowt 5.0 tersedia di Premium" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Lihat paket Premium" })).toHaveAttribute("href", "/premium");
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
