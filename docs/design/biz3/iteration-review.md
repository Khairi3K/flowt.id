# Kritik tiga putaran Home

Capture pada viewport 390×844 dan 1280×800 ada di `iterations/round-{1,2,3}/`. Keduanya menggambarkan Home dari seed Studio Lentera yang sama.

## Putaran 1 — struktur

Hero dan angka saldo sudah dipindah dari kartu ringkasan ke bagian atas; bingkai desktop mulai membedakan konteks. Kritik: area saldo masih terasa seperti kartu di dalam hero, grafik belum cukup menunjukkan bahwa ia dapat disentuh, dan konten tugas bertabrakan dengan dock pada viewport ponsel. Kaku yang tersisa: komposisi persegi/kartu (a,b,c), interaksi grafik dan gulir (g), integrasi ilustrasi (i).

## Putaran 2 — ritme dan affordance

Hero full-bleed menyatukan topbar, angka, grafik dan pemilih rentang. Aksi dibuat ringkas, daftar perhatian horizontal, serta AI dan ringkasan memakai bentuk bento. Kritik: status, gerak, dan dock masih perlu diuji saat interaksi; angka pada area kas perlu ritme berbeda dari judul. Kaku yang tersisa: interaksi yang belum dibuktikan (g) dan pemisahan dock (hanya visual layering).

## Putaran 3 — hasil yang diuji

Saldo 48px, grafik scrub dengan pilihan 7/30/90 hari, ticker, kontrol sembunyikan saldo, header ringkas saat scroll, dua kolom masuk/keluar, empat aksi, carousel tugas, kartu AI dengan robot bust, bento, dan aktivitas terbaru terlihat pada capture. Kolom desktop terpusat pada latar bermotif. Axe critical/serious = 0 pada halaman Home dan E2E menguji interaksi saldo, scroll, dan keypad.

Catatan visual: dock tetap fixed di tepi viewport dan bisa menutupi bagian carousel saat konten tepat berada di belakangnya; permukaannya opak dan konten tidak terlihat tembus. Captures lama di luar direktori `biz3/` tidak dipakai sebagai baseline karena sudah dirty di working tree.
