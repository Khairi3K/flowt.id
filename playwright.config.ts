import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: ["smoke.spec.ts", "components.spec.ts", "auth.spec.ts", "home.spec.ts", "transactions-accounts.spec.ts", "transactions.spec.ts", "expenses.spec.ts", "budget.spec.ts", "phase-10.spec.ts", "phase-11.spec.ts", "phase-12-followup.spec.ts", "phase-13.spec.ts", "biz-foundation.spec.ts", "biz2-foundation.spec.ts", "biz3-visual-review.spec.ts", "biz4-copilot.spec.ts", "ux3.spec.ts", "ux4.spec.ts", "ux5.spec.ts", "locale.spec.ts", "coverage.spec.ts", "ux4-first-run.spec.ts", "ux4-category.spec.ts", "ux4-assistant.spec.ts", "ux4-transactions.spec.ts", "ux4-data-consistency.spec.ts"],
  fullyParallel: true,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://localhost:3010", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev --hostname localhost --port 3010",
    url: "http://localhost:3010",
    env: { NODE_OPTIONS: "", PORT: "3010", FLOWT_NEXT_DIST_DIR: ".next-e2e", NEXT_PUBLIC_REPOSITORY_MODE: "local" },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
