import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { conversations } from "@/server/db/schema";
import { apiError, HttpError, json, readJson } from "@/server/http";

const renameSchema = z.object({ title: z.string().trim().min(1).max(60) });

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const [row] = await db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, user.id)));
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ ...row, createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() });
  } catch (error) { return apiError(error); }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const { title } = renameSchema.parse(await readJson(request));
    const [row] = await db.update(conversations).set({ title, updatedAt: new Date() }).where(and(eq(conversations.id, id), eq(conversations.userId, user.id))).returning({ id: conversations.id });
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ id, title });
  } catch (error) { return apiError(error); }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await params;
    const [row] = await db.delete(conversations).where(and(eq(conversations.id, id), eq(conversations.userId, user.id))).returning({ id: conversations.id });
    if (!row) throw new HttpError(404, "NOT_FOUND");
    return json({ id });
  } catch (error) { return apiError(error); }
}
