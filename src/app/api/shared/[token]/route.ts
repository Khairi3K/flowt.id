import { and, eq, gt, isNull } from "drizzle-orm";
import { createHash } from "node:crypto";
import { filterSharedData } from "@/domain/shared-view";
import { readAppData } from "@/server/db/app-data";
import { db } from "@/server/db/client";
import { sharedViews } from "@/server/db/schema";
import { HttpError, json, rateLimit } from "@/server/http";

function unavailable() { return json({ error: { code: "NOT_FOUND" } }, 404, { "X-Robots-Tag": "noindex, nofollow" }); }

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const noIndex = { "X-Robots-Tag": "noindex, nofollow" };
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return unavailable();
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`shared-view:${ip}:${tokenHash}`, 60, 60 * 60_000)) return json({ error: { code: "RATE_LIMITED" } }, 429, noIndex);
  try {
    const [link] = await db.select().from(sharedViews).where(and(eq(sharedViews.tokenHash, tokenHash), isNull(sharedViews.revokedAt), gt(sharedViews.expiresAt, new Date())));
    if (!link) return unavailable();
    const { data } = await readAppData(link.userId, "Tampilan bersama");
    const filtered = filterSharedData(data, { id: link.id, token: "", accountIds: link.accountIds as string[], includeSummary: link.includeSummary, revoked: false, createdAt: link.createdAt.toISOString(), expiresAt: link.expiresAt.toISOString() });
    if (!filtered) return unavailable();
    return json(filtered, 200, noIndex);
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) return unavailable();
    return json({ error: { code: "INTERNAL_ERROR" } }, 500, noIndex);
  }
}
