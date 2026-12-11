import { z } from "zod";
import { requireUser } from "@/server/authz";
import { clearUserData, readAppData, replaceAppData } from "@/server/db/app-data";
import { apiError, json, readJson } from "@/server/http";

const saveSchema = z.object({ data: z.unknown(), revision: z.number().int().nonnegative() });
const revisionSchema = z.object({ revision: z.number().int().nonnegative() });

export async function GET() {
  try {
    const user = await requireUser();
    return json(await readAppData(user.id, user.name));
  } catch (error) { return apiError(error); }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const input = saveSchema.parse(await readJson(request));
    const result = await replaceAppData(user.id, input.data, input.revision);
    return json({ data: (await readAppData(user.id, user.name)).data, revision: result.revision });
  } catch (error) { return apiError(error); }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser();
    const { revision } = revisionSchema.parse(await readJson(request));
    await clearUserData(user.id, user.name, revision);
    return json(await readAppData(user.id, user.name));
  } catch (error) { return apiError(error); }
}
