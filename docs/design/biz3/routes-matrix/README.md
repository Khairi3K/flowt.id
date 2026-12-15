# Matriks Business ? state Berjalan

- 38 route ? 4 viewport (360, 390, 768, 1280) ? 2 locale (`id`, `en`) = 304 screenshot.
- Semua screenshot tersedia di folder locale dengan nama `<route>-<width>.png`.
- Ringkasan 390px `id`: `contact-sheet-id-390.png`.
- Kondisi lain: Studio Lentera berdata. State Baru dan Padat hanya punya capture Home/Penjualan pada 390px; belum ada matriks untuk kedua state itu.
- Pemeriksaan Playwright lulus tanpa overflow pada empat viewport; Axe critical/serious 0 pada route 390px.
- Reproduksi: `$env:BIZ1_CAPTURE_DIR='docs/design/biz3/routes-matrix'; pnpm exec playwright test tests/e2e/biz-foundation.spec.ts --grep 'BIZ routes are readable and responsive with evidence at key widths'` (PowerShell).
