process.env.DATABASE_URL = "pglite:memory";
process.env.BETTER_AUTH_SECRET ??= "integration-test-secret-32-characters-minimum";
process.env.BETTER_AUTH_URL ??= "http://localhost:3000";
