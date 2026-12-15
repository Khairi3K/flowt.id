# Keputusan UX-5

- Baseline 35 route bersumber dari matriks UX-4; route yang ditambahkan sejak itu memakai padanan Home/Bisnis terdekat dari matriks BIZ-1. `/not-found` dibandingkan ke root sebagai pola T7. Capture setelah mencakup 40 route `page.tsx`/not-found dan 30 jalur Bisnis langsung.

- Aset robot dari ZIP dan unggahan individual cocok; gunakan berkas asli di `public/brand/robot/` tanpa modifikasi. Screenshot 03 disimpan dari gambar owner, screenshot 01 memakai contact sheet Bisnis yang sudah dibuat. Screenshot onboarding error 02 belum tersedia; akan direproduksi lokal pada Bagian 11.
- UX-5 mengizinkan penyusunan ulang lintas Pribadi/Bisnis dan mengungguli arah visual UX-4 serta BIZ-2. Kontrak domain, repository, API, rumus, pajak, dan simpan/hapus tetap.
- Home A/B/C akan dibandingkan dengan data dan komponen yang sama; keputusan produksi dicatat setelah rubrik dan capture responsif dinilai.
- Varian produksi Home adalah **A, ringkasan berurutan**: saldo langsung diikuti kartu Flowt AI dan akses cepat, lalu akun, ringkasan bulan, transaksi, dan akses Bisnis. Urutan ini membuat angka utama dan tindakan berikutnya terlihat sebelum rincian.
- Tablet dan desktop memakai kolom 480px di tengah; pada desktop Pribadi kolom dimulai setelah sidebar 256px. Dock memakai bingkai tetap 64px dengan tombol tambah 48px di dalamnya.
- Assistant Pribadi dan Bisnis memakai konteks serta adapter masing-masing; keduanya berbagi ukuran, hierarki, dan pola presentasi T5 agar data antar-workspace tetap terpisah.
