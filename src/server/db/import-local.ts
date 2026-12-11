import "server-only";
import { and, eq } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { planLimit } from "@/domain/plan";
import { localImportSchema } from "@/domain/local-import-schema";
import { mergeLocalAppData } from "@/domain/merge-local-data";
import { AppDataError, replaceAppDataInTransaction, readAppData } from "./app-data";
import { db } from "./client";
import { conversations, sharedViews, userProfiles, userSettings } from "./schema";

export async function importLocalData(userId: string, userName: string, payloadValue: unknown, expectedRevision: number) {
  const payload = localImportSchema.parse(payloadValue);
  const prefix = `import_${createHash("sha256").update(userId).digest("hex").slice(0, 16)}_`;
  const currentState = await readAppData(userId, userName);
  if (currentState.revision !== expectedRevision) throw new AppDataError("CONFLICT");
  const data = mergeLocalAppData(currentState.data, payload.data, prefix);
  data.profile.id = userId;
  const importedConversations = payload.conversations.map((conversation) => ({
    ...conversation,
    id: `${prefix}${conversation.id}`,
    messages: conversation.messages.map((message) => ({ ...message, id: `${prefix}${message.id}` })),
  }));
  const accountId = new Map(payload.data.accounts.map((account) => [account.id, `${prefix}${account.id}`]));
  const importedLinks = payload.sharedLinks.filter((link) => !link.revoked).map((link) => ({
    id: `${prefix}${link.id}`,
    accountIds: link.accountIds.map((id) => accountId.get(id)!),
    includeSummary: link.includeSummary,
    createdAt: link.createdAt,
  }));
  const issuedTokens = new Map<string, string>();

  await db.transaction(async (tx) => {
    const [profile] = await tx.select({ plan: userProfiles.plan, revision: userProfiles.revision, localImportedAt: userProfiles.localImportedAt }).from(userProfiles).where(eq(userProfiles.userId, userId));
    if (!profile) throw new AppDataError("NOT_FOUND");
    if (profile.localImportedAt) throw new AppDataError("ALREADY_IMPORTED");
    const plan = profile.plan as "free" | "premium";
    const sharedLimit = planLimit(plan, "sharedMembers");
    if (sharedLimit !== null && importedLinks.length > sharedLimit) throw new AppDataError("PLAN_LIMIT");
    const result = await replaceAppDataInTransaction(tx, userId, data, expectedRevision);
    await tx.insert(userSettings).values({ userId, settings: payload.settings }).onConflictDoUpdate({ target: userSettings.userId, set: { settings: payload.settings, updatedAt: new Date() } });
    for (const conversation of importedConversations) {
      await tx.insert(conversations).values({ ...conversation, userId, createdAt: new Date(conversation.createdAt), updatedAt: new Date(conversation.updatedAt) }).onConflictDoNothing();
    }
    for (const link of importedLinks) {
      const token = randomBytes(32).toString("base64url");
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await tx.insert(sharedViews).values({ id: link.id, userId, tokenHash, accountIds: link.accountIds, includeSummary: link.includeSummary, createdAt: new Date(link.createdAt), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
      issuedTokens.set(link.id, token);
    }
    await tx.update(userProfiles).set({ localImportedAt: new Date() }).where(and(eq(userProfiles.userId, userId), eq(userProfiles.revision, result.revision)));
  });
  const { data: savedData, revision } = await readAppData(userId, data.profile.name);
  return {
    data: savedData,
    revision,
    links: importedLinks.map((link) => ({ id: link.id, accountIds: link.accountIds, includeSummary: link.includeSummary, revoked: false, createdAt: link.createdAt, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), token: issuedTokens.get(link.id) })),
  };
}
