import { and, eq, gt, inArray, isNull, ne } from "drizzle-orm";
import { createHash, randomBytes } from "node:crypto";
import { planLimit } from "@/domain/plan";
import { sharedLinkCommandSchema, type SharedLink } from "@/domain/shared-view";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { accounts, sharedViews, userProfiles } from "@/server/db/schema";
import { apiError, HttpError, json, rateLimit, readJson } from "@/server/http";

function toLink(row: typeof sharedViews.$inferSelect): SharedLink {
  return { id: row.id, accountIds: row.accountIds as string[], includeSummary: row.includeSummary, revoked: row.revokedAt !== null, createdAt: row.createdAt.toISOString(), expiresAt: row.expiresAt.toISOString() };
}

export async function GET() {
  try {
    const user = await requireUser();
    const now = new Date();
    const rows = await db.select().from(sharedViews).where(and(eq(sharedViews.userId, user.id), isNull(sharedViews.revokedAt), gt(sharedViews.expiresAt, now)));
    return json(rows.map(toLink));
  } catch (error) { return apiError(error); }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`shared-links:${user.id}`, 20, 60_000)) throw new HttpError(429, "RATE_LIMITED");
    const commands = sharedLinkCommandSchema.parse(await readJson(request));
    const issued = new Map<string, string>();
    const result = await db.transaction(async (tx) => {
      const owned = new Set((await tx.select({ id: accounts.id }).from(accounts).where(eq(accounts.userId, user.id))).map((row) => row.id));
      const [profile] = await tx.select({ plan: userProfiles.plan }).from(userProfiles).where(eq(userProfiles.userId, user.id));
      const current = await tx.select().from(sharedViews).where(eq(sharedViews.userId, user.id));
      const requestedIds = commands.map((command) => command.id);
      if (requestedIds.length) {
        const [foreign] = await tx.select({ id: sharedViews.id }).from(sharedViews).where(and(inArray(sharedViews.id, requestedIds), ne(sharedViews.userId, user.id))).limit(1);
        if (foreign) throw new HttpError(404, "NOT_FOUND");
      }
      const requested = new Map(current.map((row) => [row.id, row]));
      const now = new Date();
      for (const command of commands) {
        if (command.accountIds.some((id) => !owned.has(id))) throw new HttpError(404, "NOT_FOUND");
        const existing = requested.get(command.id);
        if (existing) {
          await tx.update(sharedViews).set({ accountIds: command.accountIds, includeSummary: command.includeSummary, revokedAt: command.revoked ? existing.revokedAt ?? now : null })
            .where(and(eq(sharedViews.id, existing.id), eq(sharedViews.userId, user.id)));
          continue;
        }
        if (command.revoked) throw new HttpError(404, "NOT_FOUND");
        const token = randomBytes(32).toString("base64url");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        await tx.insert(sharedViews).values({ id: command.id, userId: user.id, tokenHash, accountIds: command.accountIds, includeSummary: command.includeSummary, createdAt: now, expiresAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) });
        issued.set(command.id, token);
      }
      const updated = await tx.select().from(sharedViews).where(eq(sharedViews.userId, user.id));
      const active = updated.filter((row) => !row.revokedAt && row.expiresAt > now).length;
      const limit = planLimit((profile?.plan ?? "free") as "free" | "premium", "sharedMembers");
      if (limit !== null && active > limit) throw new HttpError(403, "PLAN_LIMIT");
      return updated;
    });
    return json(result.map((row) => ({ ...toLink(row), ...(issued.has(row.id) ? { token: issued.get(row.id) } : {}) })));
  } catch (error) { return apiError(error); }
}
