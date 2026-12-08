// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./progress-bar";

describe("ProgressBar", () => {
  it("shows warning at eighty percent and danger beyond the limit", () => {
    const { rerender } = render(<ProgressBar value={80} label="Budget" />);
    const progress = screen.getByRole("progressbar", { name: "Budget" });
    expect(progress.querySelector("div")).toHaveClass("bg-warning");
    rerender(<ProgressBar value={120} label="Budget" />);
    expect(progress).toHaveAttribute("aria-valuenow", "100");
    expect(progress).toHaveAttribute("aria-valuetext", "120%");
    expect(progress.querySelector("div")).toHaveClass("bg-danger");
  });
});
