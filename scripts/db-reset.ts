import { relative, resolve, dirname } from "node:path";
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
  if (process.env.NODE_ENV === "production") throw new Error("db:reset dilarang di production.");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL wajib diisi sebelum reset.");
  if (url.startsWith("pglite:")) {
    const directory = resolve(process.cwd(), url.slice("pglite:".length));
    const localDataDirectory = resolve(process.cwd(), ".data");
    const pathFromData = relative(localDataDirectory, directory);
    if (!pathFromData || pathFromData.startsWith("..")) throw new Error("Reset PGlite hanya diizinkan pada direktori anak .data.");
    await mkdir(dirname(directory), { recursive: true });
    const client = new PGlite(directory);
    try {
      await client.exec("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
      await migratePglite(drizzlePglite({ client, schema }), { migrationsFolder: "drizzle" });
    } finally { await client.close(); }
  } else if (url.startsWith("postgres://") || url.startsWith("postgresql://")) {
    const parsed = new URL(url);
    if (!( ["localhost", "127.0.0.1", "::1"].includes(parsed.hostname)) || !["flowt", "flowt_test"].includes(parsed.pathname.slice(1))) {
      throw new Error("Reset PostgreSQL hanya untuk database lokal flowt atau flowt_test.");
    }
    const client = postgres(url, { max: 1, prepare: false });
    try {
      await client.unsafe("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
      await migratePostgres(drizzlePostgres(client, { schema }), { migrationsFolder: "drizzle" });
    } finally { await client.end(); }
  } else {
    throw new Error("DATABASE_URL memakai skema yang tidak didukung.");
  }
  console.log("Database lokal direset dan dimigrasikan.");
}

void main().catch(() => {
  console.error("Reset database gagal. Periksa target database development lokal; kredensial tidak dicetak.");
  process.exitCode = 1;
});
