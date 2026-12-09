import { z } from "zod";
export const assistantTools = [
  { name: "list_accounts", description: "Daftar akun dan saldo", requiresConfirmation: false, schema: z.object({}) },
  { name: "query_transactions", description: "Cari transaksi berdasarkan filter", requiresConfirmation: false, schema: z.object({ startDate: z.string().optional(), endDate: z.string().optional(), accountId: z.string().optional(), categoryId: z.string().optional(), type: z.enum(["income", "expense", "transfer"]).optional(), query: z.string().optional() }) },
  { name: "get_period_summary", description: "Ringkasan pemasukan, pengeluaran, kategori periode", requiresConfirmation: false, schema: z.object({ startDate: z.iso.date(), endDate: z.iso.date(), accountId: z.string().optional() }) },
  { name: "get_budget_status", description: "Status budget bulan berjalan", requiresConfirmation: false, schema: z.object({ month: z.string().regex(/^\d{4}-\d{2}$/).optional() }) },
  { name: "create_transaction_draft", description: "Buat draf transaksi yang harus dikonfirmasi pengguna", requiresConfirmation: true, schema: z.object({ text: z.string().optional(), type: z.enum(["expense", "income", "transfer"]).optional(), amountMinor: z.number().int().positive().optional(), accountId: z.string().optional(), toAccountId: z.string().optional(), categoryId: z.string().optional(), merchant: z.string().optional(), date: z.iso.date().optional(), note: z.string().optional() }) },
  { name: "create_budget_draft", description: "Buat draf perubahan budget yang harus dikonfirmasi", requiresConfirmation: true, schema: z.object({ month: z.string().regex(/^\d{4}-\d{2}$/), amountMinor: z.number().int().positive(), categoryId: z.string().nullable().optional() }) },
  { name: "simulate_savings_plan", description: "Simulasikan waktu mencapai target tabungan", requiresConfirmation: false, schema: z.object({ monthlyAmountMinor: z.number().int().positive(), targetAmountMinor: z.number().int().positive(), months: z.number().int().positive().optional() }) },
  { name: "list_bills", description: "Daftar tagihan", requiresConfirmation: false, schema: z.object({}) },
  { name: "create_bill_draft", description: "Draf tagihan yang harus dikonfirmasi", requiresConfirmation: true, schema: z.object({ name: z.string(), amountMinor: z.number().int().positive(), dueDate: z.iso.date(), recurrence: z.enum(["once", "weekly", "monthly", "yearly"]) }) },
  { name: "list_goals", description: "Daftar target tabungan", requiresConfirmation: false, schema: z.object({}) },
] as const;
type JsonSchema = { type?: string | string[]; nullable?: boolean; description?: string; properties?: Record<string, JsonSchema>; items?: JsonSchema; required?: string[]; enum?: string[]; format?: string };
function geminiSchema(value: JsonSchema): JsonSchema {
  const result: JsonSchema = {};
  if (value.type) {
    const type = Array.isArray(value.type) ? value.type.find((item) => item !== "null") : value.type;
    if (type) result.type = type.toUpperCase();
    if (Array.isArray(value.type) && value.type.includes("null")) result.nullable = true;
  }
  if (value.description) result.description = value.description;
  if (value.enum) result.enum = value.enum;
  if (value.format) result.format = value.format;
  if (value.required) result.required = value.required;
  if (value.properties) result.properties = Object.fromEntries(Object.entries(value.properties).map(([key, child]) => [key, geminiSchema(child)]));
  if (value.items) result.items = geminiSchema(value.items);
  return result;
}
export function toGeminiFunctionDeclarations() {
  return assistantTools.map((tool) => ({ name: tool.name, description: tool.description, parameters: geminiSchema(z.toJSONSchema(tool.schema) as JsonSchema) }));
}
