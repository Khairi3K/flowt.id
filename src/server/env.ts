import "server-only";
import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi."),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET minimal 32 karakter."),
  BETTER_AUTH_URL: z.url("BETTER_AUTH_URL harus berupa URL."),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().optional(),
  GEMINI_MODEL_EXTRACT: z.string().optional(),
  ASSISTANT_PROVIDER: z.enum(["gemini", "mock"]).default("mock"),
});

const result = serverEnvSchema.safeParse(process.env);
if (!result.success) {
  const missing = result.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(`Konfigurasi server tidak valid: ${missing}. Periksa .env.local.`);
}

export const serverEnv = result.data;
if (serverEnv.ASSISTANT_PROVIDER === "gemini" && (!serverEnv.GEMINI_API_KEY || !serverEnv.GEMINI_MODEL)) {
  throw new Error("ASSISTANT_PROVIDER=gemini memerlukan GEMINI_API_KEY dan GEMINI_MODEL di .env.local.");
}
