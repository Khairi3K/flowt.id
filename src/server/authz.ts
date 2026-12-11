import "server-only";
import { getCurrentSession } from "@/server/auth";
import { HttpError } from "@/server/http";

export async function requireUser() {
  const session = await getCurrentSession();
  if (!session?.user) throw new HttpError(401, "UNAUTHENTICATED");
  return session.user;
}
