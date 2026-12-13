// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/layout/logo";

describe("Logo", () => {
  it("uses the Flowt mark for the default brand variant", () => {
    render(<Logo />);
    expect(screen.getByRole("img", { name: "Flowt" })).toHaveAttribute("src", "/brand/flowt-mark.svg");
  });

  it("uses the reversed horizontal wordmark on dark surfaces", () => {
    render(<Logo variant="horizontal" tone="light" alt="" />);
    expect(screen.getByRole("presentation")).toHaveAttribute("src", "/brand/flowt-logo-horizontal-reversed.svg");
  });
});
