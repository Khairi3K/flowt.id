Berikutnya: audit visual Copilot per komponen/state, matriks route untuk state Baru/Padat, lalu bandingkan ukuran bundle.

# Checklist BIZ-3

## Dasar

- [x] Diagnosis dan keputusan dicatat; aturan visual/token baru dibatasi ke `[data-app="business"]`.
- [x] Inventaris BIZ-4 terisi; perilaku persetujuan/undo diuji (3/3).
- [x] Token Business terisolasi dan didokumentasikan.
- [ ] Regresi screenshot Pribadi belum dijalankan; tidak ada edit langsung ke komponen Personal atau token global.

## Home

- [x] Tiga putaran 390/1280 dicapture dan dikritik; rubric mencatat nilai tiap bagian.
- [x] Hero full-bleed, grafik scrub, ticker, hide balance, dan scroll collapse.
- [x] Masuk/keluar, aksi cepat, bento, langkah awal/perlu tindakan, kartu AI, aktivitas terbaru.
- [x] State Baru direkam dengan grafik hantu dan langkah awal.

## Business lainnya

- [x] Penjualan/Pembelian mendapat ringkasan status; Composer keypad; Laporan, Kas & Bank, Menu memakai styling scoped.
- [x] Matriks state Berjalan: 38 route ? 4 viewport ? 2 locale (304 capture) di `docs/design/biz3/routes-matrix/`; overflow 0 dan Axe critical/serious 0 pada 390px. Matriks state Baru/Padat lintas semua route belum dibuat.
- [ ] Styling dasar Copilot diterapkan dan perilaku lulus; audit visual semua komponen/state masih terbuka.
- [x] Copy baru Home id/en; 8 route utama lolos leak check sederhana dalam id/en.
- [ ] Pseudo-locale xx dan leak sweep penuh seluruh fitur belum dibuat.

## Bukti dan verifikasi

- [x] State Padat direkam (240 faktur, 120 tagihan, nama panjang, nominal 12 digit); capture Home dan Penjualan tersedia.
- [ ] Screenshot Personal ada, tetapi baseline UX-5 berbeda konten/tanggal sehingga pixel parity belum dapat dinilai.
- [x] Axe Home state Baru/Berjalan dan 8 route utama id/en tanpa critical/serious; reduced-motion Home, hide, scrub, scroll, keypad diuji.
- [ ] Leak/radius/border lintas semua route dan ukuran belum diaudit penuh; matriks Berjalan hanya menguji label mentah terpilih, overflow, dan Axe di 390px.
- [x] CPU 4× pada scroll Home: satu long task 108ms, CLS 0; tidak ada long task berulang >50ms.
- [ ] Ukuran bundle belum dibandingkan dengan baseline sebelum perubahan.
- [ ] Rubrik seluruh route belum ≥4; stiffness/slop notes, frame motion, dan before/after montage tersedia; uji 5 detik belum dibuat.
- [x] Typecheck, lint, unit, E2E BIZ-3/BIZ-4, build, `design:check`, dan replica-brand source sweep lulus.
- [x] Progress, release checklist, dan findings diperbarui dalam commit dokumentasi.
