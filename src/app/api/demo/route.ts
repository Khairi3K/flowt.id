import { z } from "zod";
import { requireUser } from "@/server/authz";
import { loadUserDemo } from "@/server/db/app-data";
import { apiError, json, readJson } from "@/server/http";

const inputSchema = z.object({ revision: z.number().int().nonnegative() });

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const input = inputSchema.parse(await readJson(request));
    const result = await loadUserDemo(user.id, user.name, input.revision);
    return json({ data: result.data, revision: result.revision });
  } catch (error) { return apiError(error); }
}
