# Analisis referensi UX-3

## Foto inspirasi

Sumber owner: `reference/inspirasi/mybca-home.png` (1179 × 2556 px, rasio 3×; area konten setara kira-kira 393 × 852 CSS px). Warna dominan yang terukur dengan Pillow: (244, 248, 252), putih (255, 255, 255), dan biru (0, 92, 170). Warna hanya dicatat sebagai pembanding, bukan palet Flowt. Hue biru dominan sekitar 207°; primer Flowt aktif `oklch(48% 0.12 157)` berselisih sekitar 50° (OKLCH hue), melampaui batas 35°.

## Ukuran sasaran komposisi

| Elemen | Perkiraan ukuran CSS dari gambar | Keputusan Flowt |
|---|---:|---|
| Gutter utama | 20 px | Gutter mengikuti token shell 16–24 px |
| Kartu rekening | radius 20–24 px | Radius panel Flowt 20–24 px |
| Ubin menu ilustratif | 48–52 px | SVG grid 46 × 46 di dalam ubin 64 px |
| Judul seksi | 22 px tebal | Skala heading 20–22 px |
| Label menu | 12–13 px | Caption 12 px; target sentuh tetap ≥44 px |
| Hero rekening | sekitar 190–200 px tinggi | Ringkasan saldo berlapis di bawah hero |

Prinsip yang dipakai: kanvas merek, panel saldo terang yang menimpa kanvas, permukaan badan dingin, ikon berilustrasi, CTA yang jelas, dan navigasi dengan pusat aksi. Flowt mempertahankan lima tujuan produk serta bentuk, warna, copy, aset, dan susunan miliknya sendiri. Referensi tidak dipakai sebagai aset produk.

## Contact sheet owner

`owner-feedback/contact-sheet-app.png` dan `owner-feedback/contact-sheet-chat.png` tersedia dan dipakai sebagai audit awal. Sebelum perbaikan, kartu datar, kontrol browser, menu chat terbuka, ID/tanggal mentah, kepadatan desktop chat, saldo GoPay negatif, dan nilai budget janggal ditandai untuk pemeriksaan. Hasil per layar dicatat di `before-after.md`.
