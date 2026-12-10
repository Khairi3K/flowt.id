import type { Page } from "@playwright/test";

export async function chooseSelectOption(page: Page, label: string, value: string) {
  await page.getByLabel(label, { exact: true }).click();
  await page.locator(`[role="option"][data-value="${value}"]`).click();
}

export async function chooseDate(page: Page, label: string, isoDate: string) {
  await page.getByLabel(label, { exact: true }).click();
  const targetMonth = isoDate.slice(0, 7);
  const calendar = page.locator("[data-calendar-month]").last();
  for (let step = 0; step < 18; step += 1) {
    const visibleMonth = await calendar.getAttribute("data-calendar-month");
    if (visibleMonth === targetMonth) break;
    await page.getByRole("button", { name: visibleMonth! < targetMonth ? "Bulan berikutnya" : "Bulan sebelumnya" }).last().click();
  }
  await page.locator(`[data-date="${isoDate}"]`).click();
}

export async function chooseMonth(page: Page, label: string, month: string) {
  await page.getByRole("button", { name: new RegExp(`^${label}(?:,|$)`) }).click();
  const calendar = page.locator("[data-calendar-month]");
  const currentMonth = await calendar.getAttribute("data-calendar-month");
  const currentYear = Number(currentMonth?.slice(0, 4));
  const targetYear = Number(month.slice(0, 4));
  for (let step = currentYear; step > targetYear; step -= 1) await page.getByRole("button", { name: "Tahun sebelumnya" }).click();
  for (let step = currentYear; step < targetYear; step += 1) await page.getByRole("button", { name: "Tahun berikutnya" }).click();
  await page.locator(`[data-month="${month}"]`).click();
}
