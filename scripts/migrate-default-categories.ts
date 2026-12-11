try { process.loadEnvFile(".env.local"); } catch {}

const [{ migrateDefaultCategories }, { closeDatabase }] = await Promise.all([
  import("../src/server/db/app-data"),
  import("../src/server/db/client"),
]);
try { console.log(`Kategori bawaan diperiksa untuk ${await migrateDefaultCategories()} akun.`); }
catch (error) { console.error(error instanceof Error ? error.message : "Migrasi kategori gagal."); process.exitCode = 1; }
finally { await closeDatabase?.(); }
export {};
