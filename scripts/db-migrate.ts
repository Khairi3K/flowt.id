import { resolve } from "node:path";
import { mkdir } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import { migrate as migratePostgres } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { schema } from "../src/server/db/schema";

try { process.loadEnvFile(".env.local"); } catch {}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL wajib diisi sebelum migrasi.");
  if (url.startsWith("pglite:")) {
    const path = resolve(process.cwd(), url.slice("pglite:".length));
    await mkdir(resolve(path, ".."), { recursive: true });
    const client = new PGlite(path);
    try { await migratePglite(drizzlePglite({ client, schema }), { migrationsFolder: "drizzle" }); }
    finally { await client.close(); }
  } else if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    const client = postgres(url, { max: 1, prepare: false });
    try { await migratePostgres(drizzlePostgres(client, { schema }), { migrationsFolder: "drizzle" }); }
    finally { await client.end(); }
  } else {
    throw new Error("DATABASE_URL memakai skema yang tidak didukung.");
  }
  console.log("Migrasi database selesai.");
}

void main().catch((error: unknown) => {
  const url = process.env.DATABASE_URL ?? "";
  const detail = error instanceof Error ? error.message.replaceAll(url, "[DATABASE_URL]").slice(0, 240) : "kesalahan tidak dikenal";
  console.error(`Migrasi gagal (${detail}). Kredensial koneksi tidak dicetak.`);
  process.exitCode = 1;
});
