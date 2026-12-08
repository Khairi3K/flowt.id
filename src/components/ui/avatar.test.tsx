// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar } from "./avatar";

afterEach(cleanup);

describe("Avatar", () => {
  it("hides decorative monograms from assistive technology", () => {
    const { container } = render(<Avatar variant="monogram" fallback="BC" alt="" />);
    expect(container.querySelector("span")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("provides a label for meaningful monograms", () => {
    render(<Avatar variant="monogram" fallback="BC" alt="Akun BCA" />);
    expect(screen.getByRole("img", { name: "Akun BCA" })).toHaveTextContent("BC");
  });
});
