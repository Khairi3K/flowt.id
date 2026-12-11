# Checklist UX-4

Berikutnya: lengkapi pseudo-locale dan terjemahan Inggris, lalu nilai rubrik per route. UX-4 masih berlangsung.

## Kondisi dan implementasi
- [x] Kondisi awal, ADR, arah visual dan aturan proyek dibaca.
- [x] Baseline proyek diperiksa.
- [x] Inventaris 35 route dibuat di `docs/design/ux4/screens.md`.
- [x] Akar kategori bawaan ditangani: 42 kategori stabil, migrasi lokal/API, picker berkelompok dan searchable.
- [x] Validasi kategori tidak muncul sebelum interaksi pada form manual.
- [x] Jumlah rekening Home dan pilihan rekening form diperiksa dari repository yang sama.
- [x] Preferensi `id`/`en` tersimpan, cookie dan `<html lang>` berubah, serta pilihan bertahan setelah reload.
- [x] Kategori bawaan memiliki nama Indonesia/Inggris; quick parse Inggris dan locale prompt Flowt AI diteruskan.
- [x] Temuan B5?B13 memiliki status dan bukti; temuan visual V masih terbuka sesuai ledger.
- [x] Matriks route otomatis dapat dibangkitkan lewat `pnpm ux4:coverage`.

## Belum selesai
- [ ] Arah v4 belum membandingkan dua varian pada Home, Transaksi dan Tambah.
- [ ] UI Inggris menyeluruh dan pemindaian string belum selesai. Help memiliki 10 artikel bilingual; konten legal English masih belum tersedia. Pseudo-locale `xx` hanya mengubah string kamus, nama kategori, dan artikel bantuan; literal lain belum otomatis diperluas.
- [x] Screenshot sebelum/sesudah 35 route ? 360/390/768/1280 ? id/en tersedia; 560 sel, 0 hilang, 0 pasangan berbagi file.
- [x] State pengguna baru untuk Home, Transaksi, Pengeluaran, Budget, Akun dalam id/en, direkam oleh E2E.
- [ ] Rubrik per route dan uji 5 detik belum dinilai; jangan menganggap entri `Belum dinilai` lulus. Baseline auth untuk empat route perlu direkam ulang setelah onboarding selesai.
- [x] Audit layout 380 pasangan route/viewport pada 10 ukuran, Axe semua route, target sentuh, clipping, overlap, spacing token, dan CLS: tidak ada temuan; CLS maksimum 0,052.
- [ ] Kontras piksel, long task, reduced-motion menyeluruh, dan uji perangkat fisik belum lengkap.
- [ ] Audit unslop sembilan pass lintas layar, sweep replica-brand final, dan crawl seluruh alur belum lengkap.
- [x] Contact sheet route terisi id/en tersedia; contact sheet pengguna baru dibangkitkan.
- [ ] Direction A/B, rubrik per route, dan pengukuran kontras akhir belum selesai.
- [x] typecheck, lint, unit 197/197, build 44 route, audit layout/Axe 380 pasangan, dan E2E selain gate rubrik (89 lulus/1 baseline di-skip sebelum lokalisasi lanjutan; test terpilih terbaru 22/22).
- [ ] Gate `coverage.spec.ts` masih gagal pada 35 route tanpa skor; rubrik belum dinilai. E2E penuh selain gate: 89 lulus/1 tes baseline lama dilewati.
- [x] Navigasi utama desktop/mobile dan nama bulan Budget mengikuti locale yang sedang aktif tanpa reload; tes locale memeriksa nav dan format bulan Inggris.
- [x] Help center 10 artikel dan Rekap Mingguan tampil dalam locale aktif; E2E memeriksa pencarian artikel, plural transaksi dan nama kategori.
- [ ] Screenshot baseline auth (`/login`, `/masuk`, `/daftar`, `/lupa-password`) perlu direkam ulang dari commit awal dengan state onboarding selesai.

Daftar status per temuan ada di `docs/design/ux4/findings.md`; register visual ada di `docs/design/ux4/slop-register.md`. UX-4 tidak dinyatakan selesai sampai seluruh butir di atas ditutup dengan bukti.
