import { expect, test } from "@playwright/test";

test("galeri komponen tidak tersedia di produksi", async ({ request }) => {
  const response = await request.get("/dev/components");
  expect(response.status()).toBe(404);
});
