import { toNextJsHandler } from "better-auth/next-js";
import { registerSchema, loginSchema, forgotPasswordSchema } from "@/domain/schemas";
import { ZodError } from "zod";
import { auth } from "@/server/auth";
import { HttpError, json, rateLimit, readJson } from "@/server/http";

const handlers = toNextJsHandler(auth);

export const GET = handlers.GET;

export async function POST(request: Request) {
  const path = new URL(request.url).pathname;
  const forwardedIp = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (path.endsWith("/sign-up/email") || path.endsWith("/sign-in/email") || path.endsWith("/request-password-reset")) {
    if (!rateLimit(`auth:${forwardedIp}`, 20, 60_000)) return json({ error: { code: "RATE_LIMITED" } }, 429);
  }
  try {
    const body = await readJson(request);
    let value = body;
    if (path.endsWith("/sign-up/email")) {
      const input = registerSchema.parse(body);
      value = { name: input.name, email: input.email, password: input.password };
    } else if (path.endsWith("/sign-in/email")) {
      value = loginSchema.parse(body);
    } else if (path.endsWith("/request-password-reset")) {
      value = { ...forgotPasswordSchema.parse(body), redirectTo: (body as { redirectTo?: string }).redirectTo ?? "/lupa-password" };
    }
    const response = await handlers.POST(new Request(request.url, { method: "POST", headers: request.headers, body: JSON.stringify(value) }));
    if (response.ok || !/\/(sign-up\/email|sign-in\/email)$/.test(path)) return response;
    return json({ error: { code: path.endsWith("/sign-up/email") ? "REGISTER_FAILED" : "INVALID_CREDENTIALS" } }, response.status);
  } catch (error) {
    if (error instanceof ZodError) return json({ error: { code: "INVALID_INPUT" } }, 400);
    if (error instanceof HttpError) return json({ error: { code: error.code } }, error.status);
    return json({ error: { code: "AUTH_REQUEST_FAILED" } }, 400);
  }
}
