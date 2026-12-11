import { and, eq, sql } from "drizzle-orm";
import { jakartaDate } from "@/lib/dates";
import { planLimit } from "@/domain/plan";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { assistantQuota, userProfiles } from "@/server/db/schema";
import { apiError, HttpError, json, rateLimit } from "@/server/http";

async function state(userId: string) {
  const today = jakartaDate();
  const [[row], [profile]] = await Promise.all([
    db.select({ count: assistantQuota.count }).from(assistantQuota).where(and(eq(assistantQuota.userId, userId), eq(assistantQuota.date, today))),
    db.select({ plan: userProfiles.plan }).from(userProfiles).where(eq(userProfiles.userId, userId)),
  ]);
  const limit = planLimit((profile?.plan ?? "free") as "free" | "premium", "assistantMessages");
  return { today, count: row?.count ?? 0, limit };
}

export async function GET() {
  try {
    const user = await requireUser();
    return json((await state(user.id)).count);
  } catch (error) { return apiError(error); }
}

export async function POST() {
  try {
    const user = await requireUser();
    if (!rateLimit(`assistant-quota:${user.id}`, 60, 60_000)) throw new HttpError(429, "RATE_LIMITED");
    const { today, limit } = await state(user.id);
    const query = db.insert(assistantQuota).values({ userId: user.id, date: today, count: 1 });
    const insert = limit === null
      ? query.onConflictDoUpdate({ target: [assistantQuota.userId, assistantQuota.date], set: { count: sql`${assistantQuota.count} + 1` } })
      : query.onConflictDoUpdate({ target: [assistantQuota.userId, assistantQuota.date], set: { count: sql`${assistantQuota.count} + 1` }, setWhere: sql`${assistantQuota.count} < ${limit}` });
    const [row] = await insert.returning({ count: assistantQuota.count });
    return json(row?.count ?? null);
  } catch (error) { return apiError(error); }
}
