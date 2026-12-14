BIZ-2 selesai; semua tahap dan gerbang verifikasi tercatat di bawah.

# Fase BIZ-2

Checkpoint awal: `a1480ba` pada `feat/biz-ui`.

## 1. Fondasi
- [x] Token tipografi dan spasi, nav bersama, shell bisnis, AppBar, pemindah mode.
- [x] Bukti 360/390/768/1280px dan tes fokus keyboard; cek layar Pribadi sebelum/sesudah.

## 2. Komponen
- [x] StatusChip, Avatar, EntityIcon, KpiCard, AgingBar, baris daftar, checklist, report row, empty/loading state, composer dan chart.
- [x] Pratinjau komponen 360/390/768px; 4 unit test, Axe tanpa serious/critical pada showcase, dan nol overflow.

## 3. Beranda
- [x] Maksimal enam blok, kesimpulan saldo, tugas, piutang/tagihan, arus kas, aktivitas.
- [x] Baru/Berjalan/Padat dan id/en; loading/galat tetap punya state yang jelas.
- Bukti: `docs/design/biz2/after/step3/`; E2E Home 1/1, Axe serious/critical 0, tanpa overflow 360/390/768/1280.

## 4. Penjualan dan Pembelian
- [x] Ringkasan, filter chip dengan hitungan, pencarian, pengelompokan, empty state, aksi bayar yang ada.
- Bukti: `docs/design/biz2/after/step4/`; E2E daftar 1/1 + empty legacy 1/1, Axe serious/critical 0, tanpa overflow 360/390/768.

## 5. Composer
- [x] Penjualan tunai, biaya, faktur, pindah dana, setoran/prive memakai alur simpan yang sama.
- Bukti: `docs/design/biz2/after/step5/`; E2E composer 1/1 dan pindah dana legacy 1/1, Axe serious/critical 0, tanpa overflow 360/390/768.

## 6. Laporan
- [x] Indeks dan detail laporan memakai angka headline, pembanding yang tersedia, grafik dan rincian.
- Bukti: `docs/design/biz2/after/step6/`; E2E laporan 1/1, Axe serious/critical 0, tanpa overflow 360/390/768.

## 7. Layar lain
- [x] Kas/Bank, Bagan Akun, Jurnal, Kontak, Produk/Jasa, Periode/Pajak, Flowt AI, Menu/Tim/Pengaturan.
- Bukti: `docs/design/biz2/after/step7/`; 11 route id 360/390/768 + en 390, Axe serious/critical 0 di id 390, tanpa overflow seluruh viewport.

## 8. Hapus kode lama dan verifikasi
- [x] Hapus komponen Bisnis lama yang tergantikan tanpa mengubah domain, model, repository atau perilaku simpan/hapus; UI composer legacy dibersihkan.
- [x] Screenshot sebelum/sesudah; audit prinsip, five-second, grayscale, rubric, montage dan slop register tersedia di `docs/design/biz2/`.
- [x] Dua putaran penuh `typecheck`, `lint`, `test` (235/235), `build`, E2E (117 lulus, 1 baseline capture dilewati, 0 gagal), Axe, regresi Pribadi, `design:check`, dan brand sweep lulus.
- [x] `docs/progress.md`, `docs/release-checklist.md`, `docs/architecture.md`, `docs/design/design-system.md` diperbarui; aturan logo institusi di `AGENTS.md` §9 sudah berlaku; implementasi dan bukti dicatat pada `5c4b02b`, checkpoint dokumentasi final menyusul.
