import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";

const manifest = JSON.parse(readFileSync(resolve("docs/design/ux4/coverage.json"), "utf8")) as {
  complete: boolean;
  expectedScreenshotCells: number;
  missingScreenshotCells: number;
  duplicateLocaleCells: number;
  missingRubricRoutes: string[];
  unscoredRubricRoutes: string[];
};

test("UX-4 has complete before/after locale screenshots and a scored rubric for every route", () => {
  expect(manifest.missingScreenshotCells).toBe(0);
  expect(manifest.duplicateLocaleCells).toBe(0);
  expect(manifest.missingRubricRoutes).toEqual([]);
  expect(manifest.unscoredRubricRoutes).toEqual([]);
  expect(manifest.complete).toBe(true);
});
