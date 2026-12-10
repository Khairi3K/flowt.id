import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: ["production.spec.ts", "phase-13-production.spec.ts"],
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3001", ...devices["Desktop Chrome"] },
  webServer: {
    command: "pnpm start --hostname 127.0.0.1 --port 3001",
    url: "http://127.0.0.1:3001",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
