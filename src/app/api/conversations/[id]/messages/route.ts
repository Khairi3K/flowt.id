import { and, eq, sql } from "drizzle-orm";
import { assistantMessageSchema } from "@/domain/assistant-schemas";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { conversations } from "@/server/db/schema";
import { apiError, HttpError, json, readJson } from "@/server/http";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const message = assistantMessageSchema.parse(await readJson(request));
    const [row] = await db.update(conversations).set({
      messages: sql`${conversations.messages} || ${JSON.stringify([message])}::jsonb`,
      updatedAt: new Date(message.createdAt),
    }).where(and(eq(conversations.id, id), eq(conversations.userId, user.id))).returning({ id: conversations.id });
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ id, message }, 201);
  } catch (error) { return apiError(error); }
}
