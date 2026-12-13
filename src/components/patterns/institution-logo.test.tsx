// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InstitutionLogo } from "@/components/patterns/institution-logo";
import { resolveInstitutionLogo } from "@/lib/institution-logos";

describe("InstitutionLogo", () => {
  it("uses the monogram when no local logo is available", () => {
    render(<InstitutionLogo institutionId="unmapped-test" name="Unknown" monogram="ZZ" alt="" />);
    expect(screen.getByText("ZZ")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("resolves only a local asset path from the generated manifest", () => {
    const logo = { status: "available", src: "/institutions/bca.svg", source: "https://cdn.simpleicons.org/bca", reason: null } as const;
    expect(resolveInstitutionLogo("bca", { bca: logo })?.src).toBe("/institutions/bca.svg");
    expect(resolveInstitutionLogo("unknown", { bca: logo })).toBeUndefined();
  });
});
