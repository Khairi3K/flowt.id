import { z } from "zod";
import { businessProfileSchema } from "@/domain/business/types";
import type { BusinessDataset, BusinessWorkspace } from "@/domain/business/types";
import { businessChartTemplate, postFromEvent } from "@/domain/business/accounting";
import { createDemoBusinessData } from "@/data/seed/business/demo";

const lineSchema = z.object({ accountCode: z.string(), accountName: z.string(), accountType: z.enum(["asset", "liability", "equity", "revenue", "expense", "ownerDraw"]), debitMinor: z.number().int().nonnegative().refine(Number.isSafeInteger), creditMinor: z.number().int().nonnegative().refine(Number.isSafeInteger) });
const journalSchema = z.object({ id: z.string(), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), memo: z.string(), sourceEvent: z.string(), receiptName: z.string().max(255).optional(), posted: z.boolean(), periodLocked: z.boolean().optional(), reversalOf: z.string().optional(), lines: z.array(lineSchema).min(2) }).superRefine((journal, context) => {
  let debit = BigInt(0);
  let credit = BigInt(0);
  journal.lines.forEach((line, index) => {
    debit += BigInt(line.debitMinor);
    credit += BigInt(line.creditMinor);
    if ((line.debitMinor === 0) === (line.creditMinor === 0)) {
      context.addIssue({ code: "custom", path: ["lines", index], message: "Jurnal harus memiliki satu sisi per baris." });
    }
  });
  if (debit !== credit) context.addIssue({ code: "custom", path: ["lines"], message: "Jurnal harus seimbang." });
});
const accountSchema = z.object({ id: z.string(), code: z.string(), name: z.string(), type: z.enum(["asset", "liability", "equity", "revenue", "expense", "ownerDraw"]), openingBalanceMinor: z.number().int() });
const invoiceSchema = z.object({ id: z.string(), contactName: z.string(), issueDate: z.string(), dueDate: z.string(), totalMinor: z.number().int().nonnegative(), paidMinor: z.number().int().nonnegative(), sent: z.boolean().optional(), cancelled: z.boolean().optional() });
const billSchema = z.object({ id: z.string(), contactName: z.string(), dueDate: z.string(), totalMinor: z.number().int().nonnegative(), paidMinor: z.number().int().nonnegative() });
const movedDraftSchema = z.object({ id: z.string(), sourceTransactionId: z.string(), sourceAccountName: z.string(), date: z.string(), type: z.enum(["income", "expense"]), amountMinor: z.number().int().positive(), merchant: z.string(), note: z.string(), status: z.enum(["draft", "confirmed"]) });
const contactSchema = z.object({ id: z.string(), name: z.string().trim().min(1).max(120), type: z.enum(["customer", "supplier", "both"]), email: z.string().max(160), phone: z.string().max(40) });
const itemSchema = z.object({ id: z.string(), name: z.string().trim().min(1).max(120), type: z.enum(["service", "product"]), priceMinor: z.number().int().nonnegative().refine(Number.isSafeInteger), quantity: z.number().int().nonnegative().nullable() });
const workspaceSchema = z.object({ id: z.string(), type: z.literal("business"), name: z.string(), createdAt: z.string(), profile: businessProfileSchema });
const datasetSchema = z.object({
  workspaces: z.array(workspaceSchema),
  accountsByWorkspace: z.record(z.string(), z.array(accountSchema)),
  journalsByWorkspace: z.record(z.string(), z.array(journalSchema)),
  invoicesByWorkspace: z.record(z.string(), z.array(invoiceSchema)),
  billsByWorkspace: z.record(z.string(), z.array(billSchema)),
  movedDraftsByWorkspace: z.record(z.string(), z.array(movedDraftSchema)).optional(),
  contactsByWorkspace: z.record(z.string(), z.array(contactSchema)).optional(),
  itemsByWorkspace: z.record(z.string(), z.array(itemSchema)).optional(),
  activeWorkspaceId: z.string().nullable(),
});

const STORAGE_KEY = "flowt:biz:v1";
const emptyData: BusinessDataset = { workspaces: [], accountsByWorkspace: {}, journalsByWorkspace: {}, invoicesByWorkspace: {}, billsByWorkspace: {}, movedDraftsByWorkspace: {}, contactsByWorkspace: {}, itemsByWorkspace: {}, activeWorkspaceId: null };

export interface BusinessRepository {
  getSnapshot(): Promise<BusinessDataset>;
  saveSnapshot(snapshot: BusinessDataset): Promise<void>;
  getWorkspace(workspaceId: string): Promise<BusinessWorkspace | null>;
  createWorkspace(profile: BusinessWorkspace["profile"], id?: string, openingBalanceMinor?: number, template?: "industry" | "standard"): Promise<BusinessWorkspace>;
  setActiveWorkspace(workspaceId: string | null): Promise<void>;
  loadDemo(todayJakarta?: string): Promise<BusinessDataset>;
  clear(): Promise<void>;
}

function browserStorage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

function todayInJakarta(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export class LocalBusinessRepository implements BusinessRepository {
  constructor(private readonly storage: Storage | null = browserStorage()) {}

  async getSnapshot(): Promise<BusinessDataset> {
    const raw = this.storage?.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(emptyData);
    return datasetSchema.parse(JSON.parse(raw)) as BusinessDataset;
  }

  async saveSnapshot(snapshot: BusinessDataset): Promise<void> {
    const validated = datasetSchema.parse(snapshot);
    this.storage?.setItem(STORAGE_KEY, JSON.stringify(validated));
  }

  async getWorkspace(workspaceId: string): Promise<BusinessWorkspace | null> {
    return (await this.getSnapshot()).workspaces.find((workspace) => workspace.id === workspaceId) ?? null;
  }

  async createWorkspace(profile: BusinessWorkspace["profile"], id = `biz-${crypto.randomUUID()}`, openingBalanceMinor = 0, template: "industry" | "standard" = "industry"): Promise<BusinessWorkspace> {
    const validProfile = businessProfileSchema.parse(profile);
    if (!Number.isSafeInteger(openingBalanceMinor) || openingBalanceMinor < 0) throw new RangeError("Saldo awal harus integer rupiah nol atau lebih.");
    const snapshot = await this.getSnapshot();
    const workspace: BusinessWorkspace = { id, type: "business", name: validProfile.name, createdAt: new Date().toISOString(), profile: validProfile };
    snapshot.workspaces.push(workspace);
    snapshot.accountsByWorkspace[id] = businessChartTemplate(id, validProfile.industry, template);
    snapshot.journalsByWorkspace[id] = openingBalanceMinor > 0 ? [postFromEvent({ kind: "owner_contribution", id: `${id}:opening`, date: todayInJakarta(), amountMinor: openingBalanceMinor })] : [];
    snapshot.invoicesByWorkspace[id] = [];
    snapshot.billsByWorkspace[id] = [];
    snapshot.movedDraftsByWorkspace ??= {};
    snapshot.movedDraftsByWorkspace[id] = [];
    snapshot.contactsByWorkspace ??= {};
    snapshot.contactsByWorkspace[id] = [];
    snapshot.itemsByWorkspace ??= {};
    snapshot.itemsByWorkspace[id] = [];
    snapshot.activeWorkspaceId = id;
    await this.saveSnapshot(snapshot);
    return workspace;
  }

  async setActiveWorkspace(workspaceId: string | null): Promise<void> {
    const snapshot = await this.getSnapshot();
    if (workspaceId && !snapshot.workspaces.some((workspace) => workspace.id === workspaceId)) throw new Error("Workspace bisnis tidak ditemukan.");
    await this.saveSnapshot({ ...snapshot, activeWorkspaceId: workspaceId });
  }

  async loadDemo(todayJakarta = todayInJakarta()): Promise<BusinessDataset> {
    const demo = createDemoBusinessData(todayJakarta);
    const current = await this.getSnapshot();
    const workspaces = new Map([...current.workspaces, ...demo.workspaces].map((workspace) => [workspace.id, workspace]));
    const snapshot: BusinessDataset = {
      workspaces: [...workspaces.values()],
      accountsByWorkspace: { ...current.accountsByWorkspace, ...demo.accountsByWorkspace },
      journalsByWorkspace: { ...current.journalsByWorkspace, ...demo.journalsByWorkspace },
      invoicesByWorkspace: { ...current.invoicesByWorkspace, ...demo.invoicesByWorkspace },
      billsByWorkspace: { ...current.billsByWorkspace, ...demo.billsByWorkspace },
      movedDraftsByWorkspace: { ...current.movedDraftsByWorkspace, ...demo.movedDraftsByWorkspace },
      contactsByWorkspace: { ...current.contactsByWorkspace, ...demo.contactsByWorkspace },
      itemsByWorkspace: { ...current.itemsByWorkspace, ...demo.itemsByWorkspace },
      activeWorkspaceId: current.activeWorkspaceId ?? demo.workspaces[0]?.id ?? null,
    };
    await this.saveSnapshot(snapshot);
    return snapshot;
  }

  async clear(): Promise<void> {
    this.storage?.removeItem(STORAGE_KEY);
  }
}

export const businessStorageKey = STORAGE_KEY;
