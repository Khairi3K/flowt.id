# UX-5 — Inventaris elevasi

Kedalaman kartu kini memakai `--shadow-card`: satu garis kontak 1px dan satu bayang ambient halus, keduanya netral dari warna permukaan. Popover memakai `--shadow-popover` dua lapis yang sedikit lebih terbaca. Tidak ada spread; navigasi bawah, ikon tile, tombol, input, chip, baris daftar, dan permukaan bertingkat tidak mendapat bayangan.

| Permukaan | Elevasi | Alasan |
| --- | --- | --- |
| `Card` (`src/components/ui/card.tsx`) | Kartu level 1 + garis batas tipis | Permukaan konten utama bersama |
| Ringkasan saldo Home | Level 1 | Merangkum saldo dan memberi pemisah visual dari latar |
| Promo Home / kartu aksi / panel auth | Level 1 | Kartu aksi atau konten yang berdiri sendiri |
| Form transaksi / onboarding di layar lebar | Level 1 | Panel fokus yang terpisah dari canvas |
| Dialog, sheet, model picker, toast, coachmark | Popover level 2 | Mengambang di atas konten |
| Area sisa budget berwarna | Level 1 | Satu panel ringkasan yang berdiri sendiri |
| Baris transaksi / akun / tagihan / target | Tanpa elevasi | Struktur list menjaga kerapian dan mudah dipindai |
| Kartu di dalam kartu | Tanpa elevasi tambahan | Mencegah bingkai dan bayangan berlapis |
| Tombol, input, chip, switch thumb, ikon tile | Tanpa elevasi | Kontrol dibedakan oleh outline, fill, atau state |
| Navigasi bawah dan tombol Tambah | Tanpa elevasi | Batas navigasi menggunakan bidang solid, bukan glow |

`design:check` sekarang menolak deklarasi `box-shadow` langsung yang bukan `none` atau token `--shadow-*`, sama seperti pemeriksaan nilai gaya arbitrer yang sudah ada.
