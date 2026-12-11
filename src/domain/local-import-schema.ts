import { z } from "zod";
import { appDataSchema } from "./app-data-schema";
import { conversationSchema } from "./assistant-schemas";
import { userSettingsSchema } from "./user-settings";

export const localImportSchema = z.object({
  data: appDataSchema,
  settings: userSettingsSchema,
  conversations: z.array(conversationSchema).max(500),
  sharedLinks: z.array(z.object({
    id: z.string().min(1).max(120), accountIds: z.array(z.string().min(1)).min(1).max(100),
    includeSummary: z.boolean(), revoked: z.boolean(), createdAt: z.iso.datetime(),
  })).max(100),
}).superRefine((payload, context) => {
  const accountIds = new Set(payload.data.accounts.map((account) => account.id));
  const seen = new Set<string>();
  for (const link of payload.sharedLinks) {
    if (seen.has(link.id)) context.addIssue({ code: "custom", path: ["sharedLinks"], message: "ID tautan harus unik." });
    seen.add(link.id);
    if (link.accountIds.some((id) => !accountIds.has(id))) context.addIssue({ code: "custom", path: ["sharedLinks"], message: "Tautan merujuk akun yang tidak tersedia." });
  }
});

export type LocalImportPayload = z.infer<typeof localImportSchema>;
