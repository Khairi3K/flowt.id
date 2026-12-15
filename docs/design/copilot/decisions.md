# Keputusan BIZ-4

- Dokumen BIZ-3 terpisah tidak ditemukan di `docs/design/`; untuk arah visual Copilot, gunakan `docs/design/biz/direction-biz.md`, sistem desain Flowt, dan temuan/capture BIZ-2 yang tersedia. UX-5 menjadi dasar struktur halaman AI.
- Istilah “data dari LOA” ditafsirkan sebagai data buku akuntansi, terutama Bagan Akun (COA); singkatan LOA tidak ditampilkan di UI.
- “Copilot” menjadi nama sementara pada satu kunci i18n `copilot.name`, agar nama produk dapat diganti sekali.
- Koneksi lembar kerja dan izin hanya direpresentasikan fixture. Semua aksi tulis tetap draf yang menunggu persetujuan dan tidak menyentuh repository buku.
- Status sinkron dan cap waktu memakai jam fixture tetap 15 Desember 2026; label status menjelaskan state simulasi tanpa mengklaim koneksi eksternal.
- Seed Bisnis repo berisi 12 akun dan workspace Kopi Senja/Studio Lentera; prompt menyebut 14 akun dan Kanca Karya. Fixture mengikuti 12 akun yang benar-benar tersedia dan workspace aktif, agar nama/angka tidak dibuat seolah berasal dari data yang tidak ada.
