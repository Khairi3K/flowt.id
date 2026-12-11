import { z } from "zod";
import { requireUser } from "@/server/authz";
import { importLocalData } from "@/server/db/import-local";
import { apiError, json, readJson } from "@/server/http";

const revisionSchema = z.object({ payload: z.unknown(), revision: z.number().int().nonnegative() });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = revisionSchema.parse(await readJson(request, 5_242_880));
    const result = await importLocalData(user.id, user.name, input.payload, input.revision);
    return json(result);
  } catch (error) { return apiError(error); }
}
