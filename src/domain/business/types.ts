import { z } from "zod";

export const businessModeSchema = z.enum(["simple", "accounting"]);
export const businessEntitySchema = z.enum(["perorangan", "UD", "CV", "PT", "lainnya"]);
export const businessIndustrySchema = z.enum(["dagang", "jasa", "fnb", "produksi", "freelancer", "lainnya"]);

export const businessProfileSchema = z.object({
  name: z.string().trim().min(1).max(100),
  entity: businessEntitySchema,
  industry: businessIndustrySchema,
  isPkp: z.union([z.boolean(), z.literal("unknown")]),
  fiscalYearStartMonth: z.number().int().min(1).max(12),
  mode: businessModeSchema,
  invoicePrefix: z.string().trim().min(1).max(12),
  defaultPaymentDays: z.number().int().min(0).max(365),
  lockedThrough: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
});

export type BusinessProfile = z.infer<typeof businessProfileSchema>;
export type BusinessMode = z.infer<typeof businessModeSchema>;
export type AccountType = "asset" | "liability" | "equity" | "revenue" | "expense" | "ownerDraw";

export interface BusinessWorkspace {
  id: string;
  type: "business";
  name: string;
  createdAt: string;
  profile: BusinessProfile;
}

export interface JournalLine {
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  debitMinor: number;
  creditMinor: number;
}

export interface Journal {
  id: string;
  date: string;
  memo: string;
  sourceEvent: string;
  receiptName?: string;
  posted: boolean;
  periodLocked?: boolean;
  reversalOf?: string;
  lines: JournalLine[];
}

export interface BusinessAccount {
  id: string;
  code: string;
  name: string;
  type: AccountType;
  openingBalanceMinor: number;
}

export interface BusinessInvoice {
  id: string;
  contactName: string;
  issueDate: string;
  dueDate: string;
  totalMinor: number;
  paidMinor: number;
  sent?: boolean;
  cancelled?: boolean;
}

export interface BusinessBill {
  id: string;
  contactName: string;
  dueDate: string;
  totalMinor: number;
  paidMinor: number;
}

export interface BusinessMovedDraft {
  id: string;
  sourceTransactionId: string;
  sourceAccountName: string;
  date: string;
  type: "income" | "expense";
  amountMinor: number;
  merchant: string;
  note: string;
  status: "draft" | "confirmed";
}

export interface BusinessContact {
  id: string;
  name: string;
  type: "customer" | "supplier" | "both";
  email: string;
  phone: string;
}

export interface BusinessItem {
  id: string;
  name: string;
  type: "service" | "product";
  priceMinor: number;
  quantity: number | null;
}

export interface BusinessDataset {
  workspaces: BusinessWorkspace[];
  accountsByWorkspace: Record<string, BusinessAccount[]>;
  journalsByWorkspace: Record<string, Journal[]>;
  invoicesByWorkspace: Record<string, BusinessInvoice[]>;
  billsByWorkspace: Record<string, BusinessBill[]>;
  movedDraftsByWorkspace?: Record<string, BusinessMovedDraft[]>;
  contactsByWorkspace?: Record<string, BusinessContact[]>;
  itemsByWorkspace?: Record<string, BusinessItem[]>;
  activeWorkspaceId: string | null;
}

export type BusinessEvent =
  | { kind: "sales_invoice"; id: string; date: string; amountMinor: number; taxMinor?: number }
  | { kind: "invoice_payment"; id: string; date: string; amountMinor: number }
  | { kind: "cash_sale"; id: string; date: string; amountMinor: number; taxMinor?: number }
  | { kind: "purchase_bill"; id: string; date: string; amountMinor: number; taxMinor?: number; inventory?: boolean }
  | { kind: "bill_payment"; id: string; date: string; amountMinor: number }
  | { kind: "cash_expense"; id: string; date: string; amountMinor: number }
  | { kind: "owner_contribution"; id: string; date: string; amountMinor: number }
  | { kind: "owner_withdrawal"; id: string; date: string; amountMinor: number }
  | { kind: "cash_transfer"; id: string; date: string; amountMinor: number }
  | { kind: "bank_fee"; id: string; date: string; amountMinor: number };

export interface TaxConfig {
  numerator: number;
  denominator: number;
  source: string;
  effectiveFrom: string;
}

export type InvoiceStatus = "draft" | "terkirim" | "sebagian" | "terlambat" | "lunas" | "batal";
export type BusinessRole = "owner" | "admin" | "accountant" | "staff" | "viewer";
