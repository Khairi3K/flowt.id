Berikutnya: audit visual Copilot per komponen/state, audit kebocoran/radius/border, lalu bandingkan ukuran bundle.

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
- [x] State Baru direkam dengan grafik hantu dan langkah awal; Home/Penjualan/Pembelian tersedia pada 360/390/768/1280, id/en (`docs/design/biz3/states/new/`).

## Business lainnya

- [x] Penjualan/Pembelian mendapat ringkasan status; Composer keypad; Laporan, Kas & Bank, Menu memakai styling scoped.
- [x] Matriks seluruh state: 38 route x 4 viewport x 2 locale x 3 state (912 capture) di `docs/design/biz3/routes-matrix/`; overflow 0 dan Axe critical/serious 0 pada seluruh route di 390px.
- [ ] Styling dasar Copilot diterapkan dan perilaku lulus; audit visual semua komponen/state masih terbuka.
- [x] Copy baru Home id/en; 8 route utama lolos leak check sederhana dalam id/en.
- [ ] Pseudo-locale xx diuji di Home; leak sweep penuh seluruh fitur belum dibuat.

## Bukti dan verifikasi

- [x] State Padat direkam (240 faktur, 120 tagihan, nama panjang, nominal 12 digit); Home/Penjualan/Pembelian tersedia pada 360/390/768/1280, id/en (`docs/design/biz3/states/dense/`), Axe serious/critical 0 pada 390px.
- [ ] Screenshot Personal ada, tetapi baseline UX-5 berbeda konten/tanggal sehingga pixel parity belum dapat dinilai.
- [x] Axe seluruh 38 route pada 390px untuk ketiga state dan dua locale tanpa critical/serious; reduced-motion Home, hide, scrub, scroll, keypad diuji.
- [ ] Leak/radius/border lintas semua route dan ukuran belum diaudit penuh; matriks menguji overflow di semua ukuran dan Axe critical/serious di 390px.
- [x] CPU 4× pada scroll Home: satu long task 108ms, CLS 0; tidak ada long task berulang >50ms.
- [ ] Ukuran bundle belum dibandingkan dengan baseline sebelum perubahan.
- [ ] Rubrik seluruh route belum ≥4; stiffness/slop notes, frame motion, dan before/after montage tersedia; uji 5 detik belum dibuat.
- [x] Typecheck, lint, unit, E2E BIZ-3/BIZ-4, build, `design:check`, dan replica-brand source sweep lulus.
- [x] Progress, release checklist, dan findings diperbarui dalam commit dokumentasi.
