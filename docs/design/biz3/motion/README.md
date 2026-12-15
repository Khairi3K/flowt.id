# Frame review BIZ-3

Urutan review yang direkam Playwright di 390px:

1. `hero-expanded-390.png` — keadaan sebelum gulir.
2. `hero-compact-390.png` — header ringkas setelah gulir 360px.
3. `chart-scrubbed-390.png` — nilai chart saat titik sebelumnya dipilih dengan tombol panah.
4. `keypad-12-390.png` — nominal setelah keypad angka disentuh.
5. `invoice-detail-390.png` — detail setelah route daftar faktur dibuka.

Gerak Home menggunakan satu sapuan opacity tipis (0.92→1) dan translasi 12px yang berhenti dalam 280ms; chart tidak berulang. Frame ini memeriksa posisi/komposisi tiap state, bukan video frame-rate atau profil jank. Uji 4× CPU dicatat terpisah di `../performance.md`.
