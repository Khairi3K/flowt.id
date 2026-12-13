import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: ["production.spec.ts", "phase-13-production.spec.ts"],
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3001", ...devices["Desktop Chrome"] },
  webServer: {
    command: "pnpm db:migrate && pnpm start --hostname 127.0.0.1 --port 3001",
    url: "http://127.0.0.1:3001",
    env: {
      NODE_OPTIONS: "",
      DATABASE_URL: "pglite:./.data/e2e-production",
      BETTER_AUTH_SECRET: "flowt-e2e-production-secret-32-characters",
      BETTER_AUTH_URL: "http://127.0.0.1:3001",
      NEXT_PUBLIC_REPOSITORY_MODE: "api",
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
