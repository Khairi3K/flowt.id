import { chromium } from "@playwright/test";

const baseURL = process.env.FLOWT_URL ?? "http://localhost:3011";
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
let failSessionChecks = false;
await page.route("**/api/auth/get-session", (route) => failSessionChecks
  ? route.fulfill({ status: 500, contentType: "application/json", body: JSON.stringify({ message: "database unavailable" }) })
  : route.fulfill({ status: 200, contentType: "application/json", body: "null" }));
page.on("requestfailed", (request) => console.log("REQUEST_FAILED", request.url(), request.failure()?.errorText));
page.on("response", (response) => {
  if (response.url().includes("/api/")) console.log("API_RESPONSE", response.status(), new URL(response.url()).pathname);
});
page.on("pageerror", (error) => console.log("PAGE_ERROR", error.message));
page.on("console", (message) => {
  if (message.type() === "error") console.log("CONSOLE_ERROR", message.text());
});
await page.goto(`${baseURL}/onboarding`);
for (let step = 0; step < 3; step += 1) await page.getByRole("button", { name: "Lanjut" }).click();
failSessionChecks = true;
await page.getByRole("button", { name: "Daftar" }).click();
await page.waitForURL(/\/daftar$/, { timeout: 10_000 });
if (await page.getByText("Tidak bisa menyimpan langkah ini. Coba lagi.").count()) throw new Error("Onboarding failure banner was shown.");
console.log("ONBOARDING_RESULT", page.url(), await page.evaluate(() => localStorage.getItem("flowt:onboarding:v1")), "no onboarding error");
failSessionChecks = false;
await page.unroute("**/api/auth/get-session");
await page.getByLabel("Nama lengkap").fill("Pengguna UX-5");
await page.getByLabel("Email").fill(`ux5-${Date.now()}@flowt.test`);
await page.getByLabel("Kata sandi", { exact: true }).fill("UX5aman-2026!");
await page.getByLabel("Ulangi kata sandi").fill("UX5aman-2026!");
await page.getByRole("button", { name: "Buat akun", exact: true }).click();
try {
  await page.waitForURL(/\/home$/, { timeout: 15_000 });
} catch {
  console.log("REGISTRATION_STATE", page.url(), await page.locator("body").innerText());
  throw new Error("Registration did not reach Home.");
}
console.log("API_AUTH_FLOW", page.url(), "registration reached Home");
await browser.close();
