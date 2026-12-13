Berikutnya: rapikan pola list, nominal, status, dan teks tanggal pada seluruh halaman Bisnis.

- [x] Branch `feat/biz-ui` dan checkpoint sebelum pekerjaan baru (`684640a`).
- [x] Audit route, parity komponen, batas perilaku, dan capture awal.
- [x] Rapikan kerangka shell, identitas workspace, navigasi, serta home Bisnis.
- [x] Selaraskan form dan halaman daftar/detail dengan pola UI bersama.
- [x] Samakan visual AI dan model picker dengan Flowt AI Pribadi.
- [x] Tambah regression tests, screenshot id/en, rubric, dan montage.
- [x] Jalankan semua verifikasi, update dokumentasi, dan buat commit akhir.

## Bukti implementasi

- `BrandSwitch`, shell, five-slot bottom navigation, shared form controls, Money, date formatting, business labels, grouped quick links, and shared AI `ModelPicker` are in place; aturan keuangan, domain, dan persistensi tidak diubah.
- 38 route × 2 bahasa × 4 viewport sudah ditangkap. Matrix memeriksa overflow semua ukuran dan Axe critical/serious pada 390px; regression checks memastikan label jurnal id/en. Bukti ada di `docs/design/biz1/after/matrix/` dan perbandingan di `docs/design/biz1/montage/`.
- Matrix awal menemukan area tabel horizontal yang tak bisa difokuskan keyboard dan input berkas yang melebar; keduanya diperbaiki. Matrix lengkap terakhir lulus setelah assertion label jurnal ditambahkan.

