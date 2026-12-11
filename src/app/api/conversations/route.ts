import { desc, eq } from "drizzle-orm";
import { conversationSchema } from "@/domain/assistant-schemas";
import { requireUser } from "@/server/authz";
import { db } from "@/server/db/client";
import { conversations } from "@/server/db/schema";
import { apiError, HttpError, json, readJson } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await db.select().from(conversations).where(eq(conversations.userId, user.id)).orderBy(desc(conversations.updatedAt));
    return json(rows.map(({ userId, createdAt, updatedAt, ...row }) => { void userId; return { ...row, createdAt: createdAt.toISOString(), updatedAt: updatedAt.toISOString() }; }));
  } catch (error) { return apiError(error); }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = conversationSchema.parse(await readJson(request));
    const result = await db.insert(conversations).values({ ...input, userId: user.id, createdAt: new Date(input.createdAt), updatedAt: new Date(input.updatedAt) })
      .onConflictDoUpdate({ target: conversations.id, set: { title: input.title, messages: input.messages, updatedAt: new Date(input.updatedAt), modelId: input.modelId ?? null }, setWhere: eq(conversations.userId, user.id) }).returning({ id: conversations.id });
    if (!result.length) throw new HttpError(404, "NOT_FOUND");
    return json(input, 201);
  } catch (error) { return apiError(error); }
}
