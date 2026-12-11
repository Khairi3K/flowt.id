import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e-api",
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3002", trace: "retain-on-failure" },
  projects: [{ name: "chromium-api", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "pnpm dev --hostname 127.0.0.1 --port 3002",
    url: "http://127.0.0.1:3002",
    env: { NODE_OPTIONS: "", FLOWT_NEXT_DIST_DIR: ".next-api", NEXT_PUBLIC_REPOSITORY_MODE: "api", ASSISTANT_PROVIDER: "mock", BETTER_AUTH_URL: "http://127.0.0.1:3002" },
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
