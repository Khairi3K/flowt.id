import "server-only";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { serverEnv } from "@/server/env";
import { schema } from "./schema";

type FlowtDatabase = ReturnType<typeof drizzlePglite<typeof schema>>;
type DatabaseState = { db: FlowtDatabase; close?: () => Promise<void> };
const globalDatabase = globalThis as typeof globalThis & { __flowtDatabase?: DatabaseState };

function createDatabase(): DatabaseState {
  const connection = serverEnv.DATABASE_URL;
  if (connection.startsWith("pglite:")) {
    const target = connection.slice("pglite:".length);
    const path = resolve(/* turbopackIgnore: true */ process.cwd(), target);
    if (target !== "memory") mkdirSync(dirname(path), { recursive: true });
    const client = target === "memory" ? new PGlite() : new PGlite(path);
    return { db: drizzlePglite({ client, schema }), close: () => client.close() };
  }
  if (!connection.startsWith("postgres://") && !connection.startsWith("postgresql://")) {
    throw new Error("DATABASE_URL harus memakai pglite:, postgres://, atau postgresql://.");
  }
  const client = postgres(connection, { max: 10, prepare: false });
  return { db: drizzlePostgres(client, { schema }) as unknown as FlowtDatabase, close: () => client.end() };
}

const state = globalDatabase.__flowtDatabase ?? createDatabase();
if (process.env.NODE_ENV !== "production") globalDatabase.__flowtDatabase = state;

export const db = state.db;
export const closeDatabase = state.close;
