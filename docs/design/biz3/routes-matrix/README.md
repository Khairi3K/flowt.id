# Matriks Business - 3 state data

- 38 route x 4 viewport (360, 390, 768, 1280) x 2 locale (`id`, `en`) x 3 state (Baru, Berjalan, Padat) = 912 screenshot.
- State Baru disimpan di `new/{id,en}/`, Berjalan di `{id,en}/`, dan Padat di `dense/{id,en}/`.
- Semua screenshot tersedia di folder locale dengan nama `<route>-<width>.png`.
- Ringkasan 390px `id`: `contact-sheet-id-390.png` (Berjalan), `new/contact-sheet-id-390.png`, `dense/contact-sheet-id-390.png`; versi English tersedia pada folder state baru/Padat.
- Kondisi Baru memakai workspace baru tanpa aktivitas transaksi. Kondisi Padat memakai seed Studio Lentera yang diperluas 10x, nama mitra panjang, serta nominal 12 digit.
- Pemeriksaan Playwright lulus tanpa overflow pada empat viewport untuk semua state; Axe critical/serious 0 pada seluruh route/state di 390px. Capture penting Home/Penjualan/Pembelian untuk Baru/Padat juga tersedia di `../states/`.
- Reproduksi tiap state di PowerShell dengan `BIZ3_MATRIX_STATE` (`running`, `new`, `dense`) dan `BIZ1_CAPTURE_DIR` sebagai folder output. Jalankan test `pnpm exec playwright test tests/e2e/biz-foundation.spec.ts --grep 'BIZ routes are readable and responsive with evidence at key widths'` sekali per state.
