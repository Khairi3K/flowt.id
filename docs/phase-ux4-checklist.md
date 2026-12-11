# Checklist UX-4

Berikutnya: lengkapi lokalisasi dan matriks screenshot sebelum menetapkan arah visual final. UX-4 masih berlangsung.

## Kondisi dan implementasi
- [x] Kondisi awal, ADR, arah visual dan aturan proyek dibaca.
- [x] Baseline proyek diperiksa.
- [x] Inventaris 35 route dibuat di `docs/design/ux4/screens.md`.
- [x] Akar kategori bawaan ditangani: 42 kategori stabil, migrasi lokal/API, picker berkelompok dan searchable.
- [x] Validasi kategori tidak muncul sebelum interaksi pada form manual.
- [x] Jumlah rekening Home dan pilihan rekening form diperiksa dari repository yang sama.
- [x] Preferensi `id`/`en` tersimpan, cookie dan `<html lang>` berubah, serta pilihan bertahan setelah reload.
- [x] Kategori bawaan memiliki nama Indonesia/Inggris; quick parse Inggris dan locale prompt Flowt AI diteruskan.
- [x] Temuan inti B5?B7, B9, B11?B13 dan beberapa temuan V diperbaiki dengan test/screenshot terpilih.
- [x] Matriks route otomatis dapat dibangkitkan lewat `pnpm ux4:coverage`.

## Belum selesai
- [ ] Lima screenshot masukan owner tidak ditemukan di `docs/design/ux4/owner-feedback/`.
- [ ] Arah v4 belum membandingkan dua varian pada Home, Transaksi dan Tambah.
- [ ] UI Inggris menyeluruh, locale pseudo `xx`, pemindaian string dan dokumentasi Help/legal bilingual belum selesai.
- [ ] Screenshot sebelum/sesudah seluruh route ? 360/390/768/1280 ? id/en belum tersedia. Matriks sekarang menyatakan `incomplete`.
- [ ] Rubrik per route dan uji 5 detik belum dinilai; jangan menganggap entri `Belum dinilai` lulus.
- [ ] Audit layout penuh semua ukuran, Axe semua route, kontras piksel nyata, reduced-motion/CLS/long task, dan uji perangkat fisik belum lengkap.
- [ ] Audit unslop sembilan pass lintas layar, sweep replica-brand final, dan crawl seluruh alur belum lengkap.
- [ ] Update final README, architecture, design system, release checklist, AGENTS, contact sheet ID/EN/pengguna baru, dan laporan semua skor belum dilakukan.
- [ ] Verifikasi final seluruh unit, build dan E2E setelah perubahan UX-4 belum dijalankan.

Daftar status per temuan ada di `docs/design/ux4/findings.md`; register visual ada di `docs/design/ux4/slop-register.md`. UX-4 tidak dinyatakan selesai sampai seluruh butir di atas ditutup dengan bukti.
