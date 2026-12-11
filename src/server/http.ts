import "server-only";
import { ZodError } from "zod";
import { AppDataError } from "@/server/db/app-data";

export class HttpError extends Error {
  constructor(public readonly status: number, public readonly code: string) { super(code); }
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store, max-age=0", ...headers } });
}

export async function readJson(request: Request, limit = 1_048_576): Promise<unknown> {
  const size = Number(request.headers.get("content-length") ?? 0);
  if (size > limit) throw new HttpError(413, "BODY_TOO_LARGE");
  if (!request.body) throw new HttpError(400, "INVALID_JSON");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) { await reader.cancel(); throw new HttpError(413, "BODY_TOO_LARGE"); }
    chunks.push(value);
  }
  try {
    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch {
    throw new HttpError(400, "INVALID_JSON");
  }
}

export function apiError(error: unknown) {
  if (error instanceof HttpError) return json({ error: { code: error.code } }, error.status);
  if (error instanceof AppDataError) {
    const status = error.code === "NOT_FOUND" ? 404 : error.code === "CONFLICT" || error.code === "ALREADY_IMPORTED" ? 409 : error.code === "PLAN_LIMIT" ? 403 : 400;
    return json({ error: { code: error.code } }, status);
  }
  if (error instanceof ZodError) return json({ error: { code: "INVALID_INPUT", fields: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })) } }, 400);
  return json({ error: { code: "INTERNAL_ERROR" } }, 500);
}

// shortcut: limiter is process-local; switch to shared storage before running multiple instances.
const windows = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  if (windows.size > 2_000) for (const [entry, value] of windows) if (value.resetAt <= now) windows.delete(entry);
  const state = windows.get(key);
  if (!state || state.resetAt <= now) { windows.set(key, { count: 1, resetAt: now + windowMs }); return true; }
  state.count += 1;
  return state.count <= max;
}
