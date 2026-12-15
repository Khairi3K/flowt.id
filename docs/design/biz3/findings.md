# Temuan BIZ-3

| ID | Temuan | Status | Alasan/bukti |
|---|---|---|---|
| K1 | Bilah atas dan hero terpisah; hero menjorok dan kaku. | Fixed | Topbar menumpang pada hero full-bleed; capture round-3 390/1280. `36fcd7d`, `iterations/round-3/`. |
| K2 | Hero tidak menunjukkan saldo atau grafik. | Fixed | Saldo 48px dan grafik scrub interaktif ada di hero; E2E menguji rentang/keyboard. `36fcd7d`, `tests/e2e/biz3-visual-review.spec.ts`. |
| K3 | Kartu saldo memuat teks teknis dan terlalu banyak baris kecil. | Fixed | Saldo utama di hero dengan dua kolom arus bulanan tanpa panel saldo lama. `36fcd7d`, capture round-3. |
| K4 | Semua bagian memakai kartu/border/radius seragam. | Fixed | Home memakai carousel, aksinya, bento dan aktivitas inset; token radius Business disatukan. `36fcd7d`, `src/app/globals.css`. |
| K5 | Checklist setup mengandung langkah yang sudah pasti selesai. | Fixed | Langkah awal hanya transaksi, kontak, dan biaya; tidak ada langkah buat workspace. `36fcd7d`, `business-home.tsx`. |
| K6 | String Business bocor antarbahasa pada Home. | Fixed | Copy Home baru memakai kamus id/en; capture route saat ini id. Sweep seluruh teks semua route belum menjadi cakupan tes BIZ-3. `36fcd7d`, `src/i18n/business-home.ts`. |
| K7 | Robot AI tampak terpotong/tertempel. | Fixed | Home memakai satu bust ukuran 120px dari aset Flowt yang ada, dengan overlap dekoratif 12px; capture round-3. `36fcd7d`. |
| K8 | Dock tidak memisahkan konten dengan jelas. | Fixed | Dock memakai permukaan hijau opak dan elevasi; ia tetap fixed sehingga sebagian carousel dapat berada di belakang saat viewport berada tepat pada posisinya. `36fcd7d`, `iterations/round-3/390.png`. |
| K9 | Kolom desktop tidak dibingkai. | Fixed | Frame 480px terpusat pada kanvas bermotif; capture round-3 1280. `36fcd7d`. |
| K10 | Hierarki angka dan judul terlalu datar. | Fixed | Hierarki saldo 48px, judul 24px, dan data bento; capture round-3 390/1280. `36fcd7d`. |
| K11 | Grafik pada laporan kosong tidak memiliki nama aksesibel. | Fixed | Axe menemukan `role-img-alt` di state Baru; fallback label Bahasa Indonesia/Inggris ditambahkan dan seluruh matriks state diuji ulang. `f0a693d`, `3e05b81`, `tests/e2e/biz-foundation.spec.ts`, `business-feature-page.tsx`, `src/i18n/business.ts`. |
| K12 | Detail faktur dan kontak dari tautan daftar membuka empty state karena ID berisi `:` tidak didekode pada segmen catch-all. | Fixed | Decode ID pada cabang `sales/` dan `contacts/`; E2E mengikuti tautan aktual dari daftar dan memastikan heading record tampil. Capture detail pada matriks Berjalan/Padat diperbarui; commit `3401734`, `routes-matrix/{id,en}/invoice-detail-390.png`, `contact-detail-390.png`. |
