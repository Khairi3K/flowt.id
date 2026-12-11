import { eq } from "drizzle-orm";
import { userSettingsSchema, defaultUserSettings } from "@/domain/user-settings";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { userSettings } from "@/server/db/schema";
import { apiError, json, readJson } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    const [row] = await db.select().from(userSettings).where(eq(userSettings.userId, user.id));
    return json(row ? userSettingsSchema.parse(row.settings) : defaultUserSettings);
  } catch (error) { return apiError(error); }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const settings = userSettingsSchema.parse(await readJson(request));
    await db.insert(userSettings).values({ userId: user.id, settings }).onConflictDoUpdate({ target: userSettings.userId, set: { settings, updatedAt: new Date() } });
    return json(settings);
  } catch (error) { return apiError(error); }
}
