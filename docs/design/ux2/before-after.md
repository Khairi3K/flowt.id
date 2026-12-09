# UX-2 sebelum dan sesudah

Baseline UX-1 direkam sebelum edit ke `before/` (167 screenshot). Hasil UX-2 disimpan di `after/`; ringkasan visual: [`after-contact-sheet.png`](after-contact-sheet.png) dan [`after/chat/contact-sheet.png`](after/chat/contact-sheet.png).

| Area | Sebelum UX-2 | Sesudah UX-2 |
|---|---|---|
| Arah warna | Hijau hutan pada kertas hangat, hierarki antar layar belum seragam | Hijau bank lebih tajam di atas putih/abu dingin; alternatif cobalt dan graphite bisa diaktifkan |
| Home | Saldo dan akun bukan hierarki utama, aksi cepat terasa seperti kumpulan kartu | Saldo fokus pertama, aksi empat kolom, akun dekat di bawahnya, ringkasan lalu daftar transaksi |
| Transaksi | Filter dan tiap baris menambah tinggi | Kontrol pencarian lebih ringkas, chip mendatar, daftar berkelompok per tanggal |
| Nominal | Monospace; desimal USD tidak konsisten | Sans tabular, tanda arus eksplisit, mata uang asing mempertahankan desimal |
| Flowt AI | Komposer memiliki border ganda, textarea bisa di-resize, ikon kirim tidak jelas, saran terbungkus | Satu komposer, textarea auto-grow tanpa resize, kirim/stop eksplisit, saran horizontal, status dan kuota lebih dekat ke input |
| Layout | Bug layout di detail Budget sempit dan satu tombol ikon kurang lebar | Temuan tersebut diperbaiki; audit 245 pasangan route/viewport dijalankan ulang |

Layout diff setelah capture terhadap referensi yang tersedia menghasilkan Home 18.1 (tinggi clone 21.6% lebih pendek setelah normalisasi lebar) dan Chat 10.0 (21.3% lebih pendek). Keduanya berstatus `different`: referensi merupakan crop layar pembanding tanpa shell Flowt, sehingga angka ini hanya mengukur komposisi dan bukan sasaran menyalin tampilan. Artefak ada di [`diffs/home-reference-layout.png`](diffs/home-reference-layout.png) dan [`diffs/chat-reference-layout.png`](diffs/chat-reference-layout.png).

Hasil inspeksi 390px dan state Flowt AI diperbarui dengan `scripts/make-ux2-contact-sheets.py`. Audit responsif final mencakup 245 pasangan route/viewport; hasil rinci ada di [`layout-audit.json`](layout-audit.json). Rubrik 8 layar dan inspeksi lima detik ada di [`rubric.md`](rubric.md). Pengujian keyboard/safe-area pada perangkat fisik belum dilakukan; daftarnya ada di [`device-checklist.md`](device-checklist.md).
