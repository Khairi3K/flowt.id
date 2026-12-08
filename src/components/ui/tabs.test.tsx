// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";

describe("Tabs", () => {
  it("moves selection with arrow keys and updates aria-selected", () => {
    render(
      <Tabs defaultValue="manual">
        <TabsList>
          <TabsTrigger value="manual">Manual</TabsTrigger>
          <TabsTrigger value="upload">Upload</TabsTrigger>
        </TabsList>
        <TabsContent value="manual">Form manual</TabsContent>
        <TabsContent value="upload">Form upload</TabsContent>
      </Tabs>,
    );
    const manual = screen.getByRole("tab", { name: "Manual" });
    const upload = screen.getByRole("tab", { name: "Upload" });
    expect(manual).toHaveAttribute("aria-selected", "true");
    manual.focus();
    fireEvent.keyDown(manual, { key: "ArrowRight" });
    expect(upload).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Form upload")).toBeVisible();
  });
});
