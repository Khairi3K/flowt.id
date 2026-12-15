# Keputusan BIZ-3

- Screenshot `owner-feedback/01-home-desktop.png` dan referensi tambahan tidak tersedia; diagnosis visual bersandar pada brief tertulis dan capture repository. Tidak diklaim telah memeriksa screenshot owner.
- Seed Business yang tersedia memakai workspace `Studio Lentera` dan skema repository saat ini. Nama `Kanca Karya`, angka 14 akun, serta ukuran fixture lain pada prompt diperlakukan sebagai contoh desain, bukan sumber data baru.
- Saldo hero dihitung dari saldo awal dan jurnal kas/bank yang sudah ada; fungsi murni `buildCashBalanceHistory` hanya memasukkan jurnal terposting sampai tanggal hari ini. Kurva tanpa transaksi memakai placeholder hantu dan tidak menciptakan transaksi atau angka saldo.
- BIZ-3 menang pada presentasi visual; alur persetujuan, default hanya-baca, sakelar timpa, pratinjau, undo, fixture lokal, dan penanda mode Copilot mengikuti BIZ-4.
- Area Business memakai token khusus pada `[data-app="business"]`; token global dan tampilan Pribadi tidak diubah.
- Interpretasi ukuran: frame desktop maksimal 480px, angka hero 48px, bust 120px, overlap ilustrasi 12px, dan header ringkas 64px. Radius memakai kontrol 14px, surface 24px, hero 32px, dan pill 999px.
- State Baru dan state Padat sudah memiliki capture dan Axe; matriks Berjalan kini mencakup 38 route ? 4 viewport ? 2 locale (304 capture); state Baru/Padat di seluruh matriks belum ada. Screenshot Personal sekarang dan baseline UX-5 tersedia, tetapi konten/tanggal berbeda dan pixel diff 41,6%, sehingga baseline itu tidak cukup sebanding untuk membuktikan paritas 1%. Kode BIZ-3 tidak mengubah komponen Personal atau nilai token global. Audit leak semua halaman dan bundle delta masih terbuka.
- Checkpoint sebelum implementasi visual: BIZ-4 sudah masuk di `8c613a3`, `6a9c499`, `192d3e0`; working tree berisi screenshot/desain Pribadi dan BIZ lain yang tidak menjadi bagian commit BIZ-3.
