Berikutnya: lengkapi state Padat, regresi screenshot Pribadi, bundle-size delta, serta montase/motion review.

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
- [ ] Matriks visual penuh seluruh route Business belum dibuat.
- [ ] Styling dasar Copilot diterapkan dan perilaku lulus; audit visual semua komponen/state masih terbuka.
- [x] Copy baru Home id/en; 8 route utama lolos leak check sederhana dalam id/en.
- [ ] Pseudo-locale xx dan leak sweep penuh seluruh fitur belum dibuat.

## Bukti dan verifikasi

- [ ] Cakupan Padat dan screenshot regresi Pribadi belum lengkap; Berjalan memakai Studio Lentera.
- [x] Axe Home state Baru/Berjalan dan 8 route utama id/en tanpa critical/serious; reduced-motion Home, hide, scrub, scroll, keypad diuji.
- [ ] Leak/radius/border lintas semua route dan ukuran belum diaudit.
- [x] CPU 4× pada scroll Home: satu long task 99ms, CLS 0; tidak ada long task berulang >50ms.
- [ ] Ukuran bundle belum dibandingkan dengan baseline sebelum perubahan.
- [ ] Rubrik seluruh route belum ≥4; stiffness/slop notes ada, motion video, before/after, montage, dan uji 5 detik belum lengkap.
- [x] Typecheck, lint, unit, E2E BIZ-3/BIZ-4, build, `design:check`, dan replica-brand source sweep lulus.
- [ ] Progress, release checklist, dan findings perlu pembaruan final setelah komit dokumentasi.
