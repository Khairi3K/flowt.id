# Fase 9 — Budget: review desain

## Arah

- **Produk:** membantu pengguna Flowt mengatur batas belanja bulanan dan melihat sisa aman setiap hari.
- **Karakter:** tenang, cermat, hangat.
- **Dunia:** catatan keuangan pribadi dengan angka IDR yang mudah dibandingkan.
- **Momen:** hero sisa budget biru dengan progress, lalu daftar alokasi aktual per kategori.
- **Ciri khas:** sisa untuk transaksi yang belum dialokasikan selalu terlihat sebagai baris terakhir.

## Audit unslop

- Tidak ditemukan gradien, glow, glassmorphism, emoji dekoratif, klaim marketing, atau angka contoh yang dibuat-buat.
- Warna utama dibatasi pada hero, progress, dan status yang punya arti. Ikon memakai Lucide serta ikon kategori yang tersedia.
- Audit awal menemukan hero putih akibat kelas latar `Card` mengalahkan warna utama; hero diubah menjadi section semantik dengan latar primer langsung.
- Axe juga menemukan kontras label hero 4,43:1. Opasitas label dihapus; suite budget kini tidak memiliki temuan serious/critical.
- Tombol AI mengambang mengikuti referensi mobile. Padding bawah memberi ruang scroll agar kartu terakhir tetap bisa dijangkau.

## Perbandingan visual

- Referensi: `docs/design/reference/03-budget.png`.
- Clone: `budget-reference-390.png` (390×844), `budget-demo-390.png`, `budget-demo-768.png`, `budget-demo-1280.png`.
- Diff edge/layout: skor **19,1 — berbeda**, clone sekitar **20% lebih tinggi** dari crop referensi. Selisih terbesar berasal dari shell navigasi Flowt, pemilih bulan, dan susunan insight di luar hero. Referensi crop tidak menunjukkan shell produk lengkap; struktur tersebut dipertahankan sesuai aturan aplikasi.
- Overlay perbedaan tersimpan di `budget-diff.png`. Poles kesesuaian layar tetap masuk Fase 13.
