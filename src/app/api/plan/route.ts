import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { ensureProfile } from "@/server/db/app-data";
import { userProfiles } from "@/server/db/schema";
import { apiError, HttpError, json, rateLimit, readJson } from "@/server/http";

const planSchema = z.object({ plan: z.enum(["free", "premium"]) });

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`plan:${user.id}`, 10, 60_000)) throw new HttpError(429, "RATE_LIMITED");
    const { plan } = planSchema.parse(await readJson(request));
    await ensureProfile(user.id, user.name);
    const [current] = await db.select({ plan: userProfiles.plan, revision: userProfiles.revision }).from(userProfiles).where(eq(userProfiles.userId, user.id));
    if (!current) throw new HttpError(404, "NOT_FOUND");
    if (current.plan === plan) return json({ plan, revision: current.revision });
    const [updated] = await db.update(userProfiles).set({ plan, revision: sql`${userProfiles.revision} + 1` })
      .where(eq(userProfiles.userId, user.id)).returning({ plan: userProfiles.plan, revision: userProfiles.revision });
    if (!updated) throw new HttpError(404, "NOT_FOUND");
    return json(updated);
  } catch (error) { return apiError(error); }
}
