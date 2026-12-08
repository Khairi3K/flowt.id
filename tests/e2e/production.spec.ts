import { expect, test } from "@playwright/test";

test("galeri komponen menampilkan not-found di produksi", async ({ request }) => {
  const response = await request.get("/dev/components");
  const html = await response.text();
  expect(html).toContain("Halaman tidak ditemukan");
  expect(html).not.toContain("Pratinjau UI dan pola komposisi untuk pengembangan.");
});
