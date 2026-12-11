import "server-only";
import { headers } from "next/headers";
import { betterAuth } from "better-auth/minimal";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { serverEnv } from "@/server/env";
import { db } from "@/server/db/client";
import { account, session, user, verification } from "@/server/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema: { user, session, account, verification } }),
  baseURL: serverEnv.BETTER_AUTH_URL,
  secret: serverEnv.BETTER_AUTH_SECRET,
  trustedOrigins: [serverEnv.BETTER_AUTH_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    sendResetPassword: async () => {
      if (process.env.NODE_ENV === "development") console.info("Permintaan reset kata sandi diterima; adapter email belum dikonfigurasi.");
    },
  },
  emailVerification: {
    sendVerificationEmail: async () => {
      if (process.env.NODE_ENV === "development") console.info("Permintaan verifikasi email diterima; adapter email belum dikonfigurasi.");
    },
  },
  rateLimit: { enabled: true, window: 60, max: 30 },
});

export async function getCurrentSession() {
  return auth.api.getSession({ headers: await headers() });
}
