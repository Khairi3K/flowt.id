import { defineConfig } from "@playwright/test";
import baseConfig from "./playwright.config";

export default defineConfig({ ...baseConfig, testMatch: "**/layout-audit.spec.ts" });
