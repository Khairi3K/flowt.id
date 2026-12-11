import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import { LocalDocumentParser, parseLocalAmount } from "./parser";
import { markImportDuplicates } from "./draft-store";
import { createDemoData } from "@/data/seed/demo";
const parser = new LocalDocumentParser();
async function fixture(name: string, type = "text/csv") {
  const bytes = await readFile("tests/fixtures/uploads/" + name);
  return new File([new Uint8Array(bytes)], name, { type });
}
describe("upload parsing", () => {
  it("parses DB/CR, Indonesian amounts and dates from a bank CSV", async () => {
    const result = await parser.parse(await fixture("mutasi-bank.csv"), { categories: createDemoData().categories, today: "2026-12-09" });
    expect(result.drafts).toMatchObject([{ date: "2026-12-08", type: "expense", amountMinor: 125_000, merchant: "Indomaret" }, { date: "2026-12-07", type: "income", amountMinor: 2_000_000 }]);
    expect(parseLocalAmount("1.000.000,00")).toEqual({ amountMinor: 1_000_000, type: undefined });
    expect(parseLocalAmount("25.000 DB")).toEqual({ amountMinor: 25_000, type: "expense" });
  });
  it("parses generic CSV and Excel in the browser parser", async () => {
    const csv = await parser.parse(await fixture("generic.csv"), { today: "2026-12-09" });
    expect(csv.drafts.map((d) => d.type)).toEqual(["expense", "income"]);
    const excel = await parser.parse(await fixture("mutasi-kecil.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"), { categories: createDemoData().categories, today: "2026-12-09" });
    expect(excel.drafts).toHaveLength(2);
    expect(excel.drafts[1]?.type).toBe("income");
  });
  it("returns a column mapping screen and parses after a mapping is supplied", async () => {
    const file = await fixture("unknown-header.csv");
    const unknown = await parser.parse(file);
    expect(unknown.needsMapping).toBe(true);
    const parsed = await parser.parse(file, { today: "2026-12-09", mapping: { date: "TxnDate", description: "Merchant", amount: "Value" } });
    expect(parsed.drafts[0]).toMatchObject({ date: "2026-12-08", merchant: "Coffee shop", amountMinor: 25_000 });
  });
  it("uses demo results for PDF and images, validates size/type and marks duplicates", async () => {
    const photo = await parser.parse(await fixture("struk-demo.png", "image/png"));
    expect(photo).toMatchObject({ isDemo: true, kind: "receipt" });
    await expect(parser.parse(new File(["bad"], "bad.exe"))).rejects.toThrow(/CSV/);
    const large = { name: "large.csv", size: 10_000_001 } as File;
    await expect(parser.parse(large)).rejects.toThrow(/10 MB/);
    const duplicates = markImportDuplicates([{ id: "x", date: "2026-12-08", type: "expense", amountMinor: 100, merchant: "A", categoryId: "exp-dining", note: "", selected: true }], "acc-bca", [{ date: "2026-12-08", amountMinor: 100, accountId: "acc-bca" }]);
    expect(duplicates[0]).toMatchObject({ duplicate: true, selected: false });
  });
});
