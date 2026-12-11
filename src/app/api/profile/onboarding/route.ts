import { eq, sql } from "drizzle-orm";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { userProfiles } from "@/server/db/schema";
import { ensureProfile } from "@/server/db/app-data";
import { apiError, json } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    await ensureProfile(user.id, user.name);
    const [profile] = await db.select({ onboardedAt: userProfiles.onboardedAt }).from(userProfiles).where(eq(userProfiles.userId, user.id));
    return json({ complete: Boolean(profile?.onboardedAt) });
  } catch (error) { return apiError(error); }
}

export async function POST() {
  try {
    const user = await requireUser();
    await ensureProfile(user.id, user.name);
    const [profile] = await db.select({ onboardedAt: userProfiles.onboardedAt }).from(userProfiles).where(eq(userProfiles.userId, user.id));
    if (profile && !profile.onboardedAt) await db.update(userProfiles).set({ onboardedAt: new Date(), revision: sql`${userProfiles.revision} + 1` }).where(eq(userProfiles.userId, user.id));
    return json({ complete: true });
  } catch (error) { return apiError(error); }
}
